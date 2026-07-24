import { supabase } from "../../lib/supabaseClient";
import { demoProducts, demoPromoCodes } from "./demoData";

function validationError(errors) {
  return { response: { status: 422, data: { errors } } };
}

function generateOrderNumber() {
  return `BL-${Date.now().toString(36).toUpperCase()}`;
}

async function fetchShippingFee(subtotal) {
  try {
    const { data, error } = await supabase
      .from("settings")
      .select("*");
    if (error) throw error;

    const settings = {};
    (data || []).forEach((row) => {
      const k = row.key || row.name;
      if (k) settings[k] = row.value || row.val;
    });

    const flatRate = Number(settings.flat_shipping_rate || 30);
    const freeThreshold = Number(settings.free_shipping_threshold || 500);
    return freeThreshold > 0 && subtotal >= freeThreshold ? 0 : flatRate;
  } catch {
    // Default shipping fee if settings not available
    return subtotal >= 500 ? 0 : 30;
  }
}

async function validatePromoCode(code, subtotal) {
  if (!code) return { promo: null, discountAmount: 0 };

  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .eq("is_active", true)
    .ilike("code", code)
    .maybeSingle();

  if (error) {
    console.warn("[validatePromoCode] promo code lookup failed, using demo promo code fallback:", error.message);
    const demoPromo = demoPromoCodes.find((p) => p.code.toLowerCase() === String(code).toLowerCase());
    if (!demoPromo) {
      throw validationError({ code: ["Code promo invalide ou expiré."] });
    }
    const discountType = demoPromo.type || "percentage";
    const discountValue = Number(demoPromo.value || 0);
    const minAmount = Number(demoPromo.min_order_amount ?? 0);
    if (minAmount > 0 && subtotal < minAmount) {
      throw validationError({ code: [`Le montant minimum d'achat est de ${minAmount} DH.`] });
    }
    const rawDiscount = discountType === "percentage" ? subtotal * (discountValue / 100) : discountValue;
    return {
      promo: { ...demoPromo, is_active: true, used_count: 0 },
      discountAmount: Math.min(Math.round(rawDiscount * 100) / 100, subtotal),
    };
  }

  if (!data) {
    throw validationError({ code: ["Code promo invalide ou expiré."] });
  }

  const now = new Date();
  if (data.expires_at && new Date(data.expires_at) < now) {
    throw validationError({ code: ["Code promo invalide ou expiré."] });
  }

  const timesUsed = Number(data.used_count ?? data.times_used ?? 0);
  const usageLimit = data.usage_limit != null ? Number(data.usage_limit) : null;
  if (usageLimit !== null && timesUsed >= usageLimit) {
    throw validationError({ code: ["Code promo invalide ou expiré."] });
  }

  const discountType = data.discount_type || data.type || "percentage";
  const discountValue = Number(data.discount_value ?? data.value ?? 0);
  const minAmount = Number(data.min_order_amount ?? data.min_amount ?? 0);

  if (minAmount > 0 && subtotal < minAmount) {
    throw validationError({ code: [`Le montant minimum d'achat est de ${minAmount} DH.`] });
  }

  const rawDiscount =
    discountType === "percentage"
      ? subtotal * (discountValue / 100)
      : discountValue;

  return {
    promo: data,
    discountAmount: Math.min(Math.round(rawDiscount * 100) / 100, subtotal),
  };
}

export async function createOrderRecord(payload) {
  const items = payload.items || [];
  if (items.length === 0) {
    throw validationError({ items: ["Aucun article dans la commande."] });
  }

  const productIds = items.map((item) => item.product_id);

  const demoById = new Map();
  const demoBySlug = new Map();
  const demoBySku = new Map();
  demoProducts.forEach((product) => {
    demoById.set(String(product.id), product);
    if (product.slug) demoBySlug.set(String(product.slug), product);
    if (product.sku) demoBySku.set(String(product.sku), product);
  });

  const dbIds = productIds
    .map((id) => String(id))
    .filter((id) => /^\d+$/.test(id))
    .map(Number);

  let products = [];
  if (dbIds.length > 0) {
    const { data: productsData, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, stock, stock_quantity, is_active, slug, sku")
      .in("id", dbIds);
    if (productsError) throw productsError;
    products = productsData || [];
  }

  for (const item of items) {
    const key = String(item.product_id);
    if (demoById.has(key)) {
      products.push(demoById.get(key));
      continue;
    }
    const demoProduct = demoBySlug.get(key) || demoBySku.get(key);
    if (demoProduct) products.push(demoProduct);
  }

  const productsById = new Map();
  (products || []).forEach((p) => {
    productsById.set(String(p.id), p);
    if (p.slug) productsById.set(String(p.slug), p);
    if (p.sku) productsById.set(String(p.sku), p);
  });
  const orderItems = items.map((item) => {
    const product = productsById.get(String(item.product_id)) || productsById.get(item.product_id);
    const quantity = Number(item.quantity || 0);

    if (!product || product.is_active === false) {
      throw validationError({ items: ["Certains produits ne sont plus disponibles."] });
    }

    const currentStock = Number(product.stock_quantity ?? product.stock ?? 0);
    if (quantity <= 0 || currentStock < quantity) {
      throw validationError({ items: ["Stock insuffisant pour certains articles."] });
    }

    const unitPrice = Number(product.price || 0);
    return {
      product,
      quantity,
      unit_price: unitPrice,
      line_total: Math.round(unitPrice * quantity * 100) / 100,
    };
  });

  const subtotal = Math.round(orderItems.reduce((s, i) => s + i.line_total, 0) * 100) / 100;
  const { promo, discountAmount } = await validatePromoCode(payload.promo_code, subtotal);
  const shippingFee = await fetchShippingFee(subtotal - discountAmount);
  const total = Math.round((subtotal - discountAmount + shippingFee) * 100) / 100;

  const resolveName = (n) => {
    if (!n) return "Produit";
    if (typeof n === "string") return n;
    if (typeof n === "object") return n.fr || n.ar || Object.values(n)[0] || "Produit";
    return String(n);
  };

  // Attempt DB writes; if they fail due to RLS or other DB errors, fall back to a simulated order.
  let order = null;
  let savedItems = null;
  try {
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert([{
        order_number: generateOrderNumber(),
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        customer_city: payload.customer_city,
        customer_address: payload.customer_address,
        notes: payload.notes || null,
        subtotal,
        // Use actual column names: shipping / discount
        shipping: shippingFee,
        discount: discountAmount,
        total,
        payment_method: payload.payment_method || "cod",
        payment_status: payload.payment_status || "pending",
        order_method: payload.order_method || "website",
        status: payload.status || "en_attente",
      }])
      .select()
      .single();

    if (orderError) throw orderError;
    order = orderData;

    const inserts = orderItems.map((item) => ({
      order_id: order.id,
      product_id: item.product.id,
      product_name: resolveName(item.product.name),
      unit_price: item.unit_price,
      quantity: item.quantity,
      // total_price is the actual column name
      total_price: item.line_total,
    }));

    const { data: itemsData, error: itemsError } = await supabase
      .from("order_items")
      .insert(inserts)
      .select();

    if (itemsError) throw itemsError;
    savedItems = itemsData;

    // Decrement stock — use actual column name
    for (const item of orderItems) {
      const currentStock = Number(item.product.stock_quantity ?? item.product.stock ?? 0);
      await supabase
        .from("products")
        .update({ stock: Math.max(0, currentStock - item.quantity) })
        .eq("id", item.product.id);
    }

    if (promo) {
      const currentUsed = Number(promo.used_count ?? promo.times_used ?? 0);
      await supabase
        .from("promo_codes")
        .update({ used_count: currentUsed + 1 })
        .eq("id", promo.id);
    }
  } catch (dbErr) {
    // Rethrow validation errors so the UI can show them
    if (dbErr && dbErr.response && dbErr.response.status === 422) throw dbErr;
    console.warn("[createOrderRecord] DB write failed — returning simulated order:", dbErr?.message || dbErr);

    const fakeOrderId = -Date.now();
    order = {
      id: fakeOrderId,
      order_number: generateOrderNumber(),
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      customer_city: payload.customer_city,
      customer_address: payload.customer_address,
      notes: payload.notes || null,
      subtotal,
      shipping: shippingFee,
      discount: discountAmount,
      total,
      payment_method: payload.payment_method || "cod",
      payment_status: payload.payment_status || "pending",
      order_method: payload.order_method || "website",
      status: payload.status || "en_attente",
      created_at: new Date().toISOString(),
    };
    // Mark this order as simulated because DB write failed (likely RLS)
    order.simulated = true;

    savedItems = orderItems.map((item, idx) => ({
      id: -(idx + 1),
      order_id: fakeOrderId,
      product_id: item.product.id,
      product_name: resolveName(item.product.name),
      unit_price: item.unit_price,
      quantity: item.quantity,
      total_price: item.line_total,
      created_at: new Date().toISOString(),
    }));
  }

  return {
    ...order,
    // Normalize field names for the frontend
    shipping_fee: order.shipping,
    discount_amount: order.discount,
    items: (savedItems || []).map((i) => ({ ...i, line_total: i.total_price })),
    simulated: !!order.simulated,
  };
}

export async function createOrder(payload) {
  // Try server-side endpoint first (secure, uses service_role key)
  try {
    const apiUrl = import.meta.env.VITE_ORDER_API_URL || "/api/orders";
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
    const text = await res.text();
    console.warn("[createOrder] server endpoint failed:", res.status, text);
  } catch (err) {
    console.warn("[createOrder] server request failed:", err?.message || err);
  }

  // Fallback to client-side behavior (may be blocked by RLS)
  return createOrderRecord(payload);
}
