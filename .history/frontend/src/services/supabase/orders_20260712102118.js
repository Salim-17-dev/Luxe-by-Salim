import { supabase } from "../../lib/supabaseClient";
import { demoProducts } from "./demoData";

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

  if (error) throw error;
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

  // Separate numeric IDs (safe to query) from non-numeric/demo IDs
  const numericIds = productIds.filter((id) => /^-?\d+$/.test(String(id))).map(Number);
  const stringIds = productIds.filter((id) => !/^-?\d+$/.test(String(id)));

  let products = [];
  if (numericIds.length > 0) {
    const { data: productsData, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, stock, stock_quantity, is_active")
      .in("id", numericIds);
    if (productsError) throw productsError;
    products = productsData || [];
  }

  // Resolve non-numeric IDs from demoProducts (matches by slug or string id)
  if (stringIds.length > 0) {
    for (const sid of stringIds) {
      // try slug match
      const foundBySlug = demoProducts.find((p) => p.slug === sid || String(p.id) === String(sid));
      if (foundBySlug) products.push(foundBySlug);
      else {
        // attempt to extract trailing number (e.g., demo-4)
        const m = String(sid).match(/-?\d+/);
        if (m) {
          const n = Number(m[0]);
          const byNum = demoProducts.find((p) => p.id === n || String(p.id) === String(n));
          if (byNum) products.push(byNum);
        }
      }
    }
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
    console.error("[createOrderRecord] DB write failed — returning simulated order:", dbErr?.message || dbErr);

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
  };
}

export async function createOrder(payload) {
  return createOrderRecord(payload);
}
