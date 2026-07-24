import { supabase } from "../../../lib/supabaseClient";

function getStockValue(product) {
  return Number(product?.stock_quantity ?? product?.stock ?? 0);
}

function getThresholdValue(product) {
  return Number(product?.low_stock_threshold ?? 5);
}

export async function fetchDashboardStats() {
  const [ordersRes, productsRes, categoriesRes, messagesRes, promoRes, itemsRes] = await Promise.all([
    supabase.from("orders").select("id, total, order_method, payment_method, created_at, status, customer_phone"),
    supabase.from("products").select("id, name, stock, stock_quantity, low_stock_threshold, is_active"),
    supabase.from("categories").select("id"),
    supabase.from("contact_messages").select("id"),
    supabase.from("promo_codes").select("id, is_active, expires_at"),
    supabase.from("order_items").select("product_id, product_name, quantity"),
  ]);

  if (ordersRes.error) throw ordersRes.error;
  if (productsRes.error) throw productsRes.error;
  if (categoriesRes.error) throw categoriesRes.error;
  if (messagesRes.error) throw messagesRes.error;
  if (promoRes.error) throw promoRes.error;
  if (itemsRes.error) throw itemsRes.error;

  const orders = ordersRes.data || [];
  const products = productsRes.data || [];
  const categories = categoriesRes.data || [];
  const messages = messagesRes.data || [];
  const promos = promoRes.data || [];
  const items = itemsRes.data || [];

  const totalOrders = orders.length;
  const pct = (count) => (totalOrders === 0 ? 0 : Math.round((count / totalOrders) * 100));
  const websiteOrders = orders.filter((o) => String(o.order_method || "").toLowerCase() === "website").length;
  const whatsappOrders = orders.filter((o) => String(o.order_method || "").toLowerCase() === "whatsapp").length;
  const codOrders = orders.filter((o) => String(o.payment_method || "").toLowerCase() === "cod").length;
  const onlineOrders = orders.filter((o) => String(o.payment_method || "").toLowerCase() === "online").length;
  const pendingOrders = orders.filter((o) => {
    const status = String(o.status || "").toLowerCase();
    return status === "en_attente" || status === "pending";
  }).length;

  const lowStockCount = products.filter((p) => {
    const stock = getStockValue(p);
    const threshold = getThresholdValue(p);
    return stock > 0 && stock <= threshold;
  }).length;

  const outOfStockCount = products.filter((p) => getStockValue(p) <= 0).length;
  const customersCount = new Set(orders.map((o) => String(o.customer_phone || "").trim()).filter(Boolean)).size;

  const soldByProduct = new Map();
  items.forEach((item) => {
    const current = soldByProduct.get(item.product_id) || {
      product_id: item.product_id,
      product_name: item.product_name || "Produit",
      total_sold: 0,
    };
    current.total_sold += Number(item.quantity || 0);
    soldByProduct.set(item.product_id, current);
  });

  const now = new Date();
  const activePromoCount = promos.filter((promo) => {
    const isExpired = promo.expires_at && new Date(promo.expires_at) < now;
    return promo.is_active !== false && !isExpired;
  }).length;

  return {
    total_orders: totalOrders,
    revenue: orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    products_count: products.length,
    categories_count: categories.length,
    customers_count: customersCount,
    pending_orders: pendingOrders,
    low_stock_count: lowStockCount,
    out_of_stock_count: outOfStockCount,
    contact_messages_count: messages.length,
    promo_codes_count: promos.length,
    active_promo_count: activePromoCount,
    order_methods: {
      website: websiteOrders,
      whatsapp: whatsappOrders,
      website_pct: pct(websiteOrders),
      whatsapp_pct: pct(whatsappOrders),
    },
    payment_methods: {
      cod: codOrders,
      online: onlineOrders,
      cod_pct: pct(codOrders),
      online_pct: pct(onlineOrders),
    },
    best_sellers: Array.from(soldByProduct.values())
      .sort((a, b) => b.total_sold - a.total_sold)
      .slice(0, 5),
  };
}
