import { supabase } from "../../lib/supabaseClient";

function validationError(errors) {
  return { response: { status: 422, data: { errors } } };
}

function serviceError(message, details = {}) {
  const error = new Error(message);
  error.response = { status: 500, data: { message, ...details } };
  return error;
}

function generateOrderNumber() {
  return `BL-${Date.now().toString(36).toUpperCase()}`;
}

async function fetchShippingFee(subtotal) {
  try {
    const { data, error } = await supabase.from("settings").select("*");
    if (error) {
      console.warn("[fetchShippingFee] settings lookup failed", error);
      throw error;
    }

    const settings = {};
    (data || []).forEach((row) => {
      const k = row.key || row.name;
      if (k) settings[k] = row.value || row.val;
    });

    const flatRate = Number(settings.flat_shipping_rate || 30);
    const freeThreshold = Number(settings.free_shipping_threshold || 500);
    return freeThreshold > 0 && subtotal >= freeThreshold ? 0 : flatRate;
  } catch {
    return subtotal >= 500 ? 0 : 30;
  }
}

async function validatePromoCode(code, subtotal) {
  if (!code) return { promo: null, discountAmount: 0 };

  try {
    const { data, error } = await supabase
      .from("promo_codes")
      .select("*")
      .eq("is_active", true)
      .ilike("code", code)
      .maybeSingle();

    if (error) {
      console.warn("[validatePromoCode] promo code lookup failed:", error.message);
      return { promo: null, discountAmount: 0 };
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

    const rawDiscount = discountType === "percentage" ? subtotal * (discountValue / 100) : discountValue;

    return {
      promo: data,
      discountAmount: Math.min(Math.round(rawDiscount * 100) / 100, subtotal),
    };
  } catch (err) {
    if (err?.response?.status === 422) throw err;
    console.warn("[validatePromoCode] promo code validation failed:", err?.message || err);
    return { promo: null, discountAmount: 0 };
  }
}

function resolveProductName(product) {
  if (!product) return "Produit";
  // New flat schema: name_fr / name_ar
  return product.name_fr || product.name_ar || "Produit";
}

export async function createOrderRecord(payload) {
  try {
    const items = Array.isArray(payload?.items) ? payload.items : [];
    if (items.length === 0) {
      throw validationError({ items: ["Aucun article dans la commande."] });
    }

    const productIds = items.map((item) => item.product_id);
    const dbIds = productIds
      .map((id) => String(id))
      .filter((id) => /^\d+$/.test(id))
      .map(Number);

    let products = [];
    if (dbIds.length > 0) {
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("id, name_fr, name_ar, price, stock, stock_quantity, is_active, slug, sku")
        .in("id", dbIds);
      if (productsError) throw productsError;
      products = productsData || [];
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

      const currentStock = Number(product.stock ?? product.stock_quantity ?? 0);
      if (quantity <= 0 || currentStock < quantity) {
        throw validationError({ items: ["Stock insuffisant pour certains articles."] });
      }

      const unitPrice = Number(product.price || 0);
      const totalPrice = Math.round(unitPrice * quantity * 100) / 100;

      return {
        product,
        quantity,
        unit_price: unitPrice,
        total_price: totalPrice,
      };
    });

    const subtotal = Math.round(orderItems.reduce((sum, item) => sum + item.total_price, 0) * 100) / 100;
    const { promo, discountAmount } = await validatePromoCode(payload.promo_code, subtotal);
    const shippingFee = await fetchShippingFee(subtotal - discountAmount);
    const total = Math.round((subtotal - discountAmount + shippingFee) * 100) / 100;

    const orderPayload = {
      order_number: generateOrderNumber(),
      customer_name: payload.customer_name,
      customer_email: payload.customer_email || null,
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
      promo_code_id: promo?.id ?? null,
    };

    let orderData;
    let orderError;

    try {
      const response = await supabase.from("orders").insert([orderPayload]).select().single();
      orderData = response.data;
      orderError = response.error;
    } catch (err) {
      throw serviceError("La commande n'a pas pu être créée. Veuillez réessayer.", { cause: err?.message || err });
    }

    if (orderError) {
      console.error("[createOrderRecord] order insert failed", orderError);
      throw serviceError(orderError.message || "La commande n'a pas pu être créée.", { code: orderError.code });
    }

    const inserts = orderItems.map((item) => ({
      order_id: orderData.id,
      product_id: item.product.id,
      product_name: resolveProductName(item.product),
      unit_price: item.unit_price,
      quantity: item.quantity,
      total_price: item.total_price,
    }));

    let itemsData;
    let itemsError;
    try {
      const response = await supabase.from("order_items").insert(inserts).select();
      itemsData = response.data;
      itemsError = response.error;
    } catch (err) {
      throw serviceError("La commande a été créée mais les articles n'ont pas pu être enregistrés.", { cause: err?.message || err });
    }

    if (itemsError) {
      console.error("[createOrderRecord] order items insert failed", itemsError);
      throw serviceError(itemsError.message || "Les articles de la commande n'ont pas pu être enregistrés.", { code: itemsError.code });
    }

    for (const item of orderItems) {
      try {
        const currentStock = Number(item.product.stock ?? item.product.stock_quantity ?? 0);
        const nextStock = Math.max(0, currentStock - item.quantity);
        await supabase.from("products").update({ stock: nextStock, stock_quantity: nextStock }).eq("id", item.product.id);
      } catch (stockError) {
        console.warn("[createOrderRecord] stock update failed:", stockError?.message || stockError);
      }
    }

    if (promo) {
      try {
        const currentUsed = Number(promo.used_count ?? promo.times_used ?? 0);
        await supabase.from("promo_codes").update({ used_count: currentUsed + 1 }).eq("id", promo.id);
      } catch (promoError) {
        console.warn("[createOrderRecord] promo usage update failed:", promoError?.message || promoError);
      }
    }

    return {
      ...orderData,
      shipping: orderData.shipping ?? shippingFee,
      shipping_fee: orderData.shipping_fee ?? orderData.shipping ?? shippingFee,
      discount: orderData.discount ?? discountAmount,
      discount_amount: orderData.discount_amount ?? orderData.discount ?? discountAmount,
      items: (itemsData || []).map((item) => ({
        ...item,
        total_price: item.total_price ?? item.line_total,
        line_total: item.total_price ?? item.line_total,
      })),
      simulated: false,
    };
  } catch (err) {
    if (err?.response?.status === 422) throw err;
    if (err instanceof Error) throw err;
    throw serviceError("La commande n'a pas pu être créée. Veuillez réessayer.", { cause: err });
  }
}

export async function createOrder(payload) {
  return createOrderRecord(payload);
}
