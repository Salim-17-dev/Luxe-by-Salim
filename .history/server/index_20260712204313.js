import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "1mb" }));

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.");
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function generateOrderNumber() {
  return `BL-${Date.now().toString(36).toUpperCase()}`;
}

app.post("/api/orders", async (req, res) => {
  try {
    const payload = req.body || {};
    const items = payload.items || [];
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(422).json({ errors: { items: ["Aucun article dans la commande."] } });
    }

    const productIds = items.map((i) => Number(i.product_id)).filter((v) => Number.isFinite(v));
    const { data: productsData, error: productsError } = await supabaseAdmin
      .from("products")
      .select("id, price, stock, stock_quantity, is_active")
      .in("id", productIds);

    if (productsError) throw productsError;

    const productsById = new Map((productsData || []).map((p) => [Number(p.id), p]));

    const orderItems = [];
    for (const item of items) {
      const pid = Number(item.product_id);
      const product = productsById.get(pid);
      const qty = Number(item.quantity || 0);
      if (!product || product.is_active === false) {
        return res.status(422).json({ errors: { items: ["Certains produits ne sont plus disponibles."] } });
      }
      const currentStock = Number(product.stock_quantity ?? product.stock ?? 0);
      if (qty <= 0 || currentStock < qty) {
        return res.status(422).json({ errors: { items: ["Stock insuffisant pour certains articles."] } });
      }
      const unitPrice = Number(product.price || 0);
      orderItems.push({ product_id: pid, unit_price: unitPrice, quantity: qty, total_price: Math.round(unitPrice * qty * 100) / 100 });
    }

    const subtotal = Math.round(orderItems.reduce((s, i) => s + i.total_price, 0) * 100) / 100;

    // Basic promo validation — try to fetch promo if provided
    let discountAmount = 0;
    let promo = null;
    if (payload.promo_code) {
      const { data: promoData } = await supabaseAdmin
        .from("promo_codes")
        .select("*")
        .ilike("code", payload.promo_code)
        .maybeSingle();
      if (promoData) {
        promo = promoData;
        const discountType = promo.discount_type || promo.type || "percentage";
        const discountValue = Number(promo.discount_value ?? promo.value ?? 0);
        discountAmount = discountType === "percentage" ? Math.round(subtotal * (discountValue / 100) * 100) / 100 : discountValue;
        discountAmount = Math.min(discountAmount, subtotal);
      }
    }

    // shipping fee from settings
    let shippingFee = 0;
    try {
      const { data: settingsData } = await supabaseAdmin.from("settings").select("*");
      const settings = {};
      (settingsData || []).forEach((r) => { const k = r.key || r.name; if (k) settings[k] = r.value || r.val; });
      const flat = Number(settings.flat_shipping_rate || 30);
      const freeThreshold = Number(settings.free_shipping_threshold || 500);
      shippingFee = subtotal >= freeThreshold ? 0 : flat;
    } catch (e) {
      shippingFee = subtotal >= 500 ? 0 : 30;
    }

    const total = Math.round((subtotal - discountAmount + shippingFee) * 100) / 100;

    // Insert order
    const { data: orderData, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert([{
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
      }])
      .select()
      .single();

    if (orderError) throw orderError;

    const order = orderData;

    // Insert order_items
    const inserts = orderItems.map((it) => ({ order_id: order.id, product_id: it.product_id, product_name: String(it.product_id), unit_price: it.unit_price, quantity: it.quantity, total_price: it.total_price }));
    const { data: itemsData, error: itemsError } = await supabaseAdmin.from("order_items").insert(inserts).select();
    if (itemsError) throw itemsError;

    // Update stock and promo counters
    for (const it of orderItems) {
      const current = productsById.get(it.product_id);
      const currentStock = Number(current.stock_quantity ?? current.stock ?? 0);
      await supabaseAdmin.from("products").update({ stock: Math.max(0, currentStock - it.quantity) }).eq("id", it.product_id);
    }
    if (promo) {
      const currentUsed = Number(promo.used_count ?? promo.times_used ?? 0);
      await supabaseAdmin.from("promo_codes").update({ used_count: currentUsed + 1 }).eq("id", promo.id);
    }

    // return the saved order + items
    const result = { ...order, items: itemsData || [], shipping_fee: order.shipping, discount_amount: order.discount };
    return res.json(result);
  } catch (err) {
    console.error("/api/orders error:", err.message || err);
    return res.status(500).json({ error: err.message || String(err) });
  }
});

const port = process.env.PORT || 8787;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
