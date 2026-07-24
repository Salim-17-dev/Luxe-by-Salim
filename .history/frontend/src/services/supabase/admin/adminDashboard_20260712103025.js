import { supabase } from "../../../lib/supabaseClient";
import { demoProducts, demoOrders } from "../../supabase/demoData";

export async function fetchDashboardStats() {
  const [ordersRes, productsRes, itemsRes] = await Promise.all([
    supabase
      .from("orders")
      .select("id, total, order_method, payment_method, created_at"),
    supabase
      .from("products")
      .select("id, name, stock, stock_quantity, low_stock_threshold"),
    supabase
      .from("order_items")
      .select("product_id, product_name, quantity"),
  ]);

  if (ordersRes.error) console.error("[dashboard] orders:", ordersRes.error.message);
  if (productsRes.error) console.error("[dashboard] products:", productsRes.error.message);
  if (itemsRes.error) console.error("[dashboard] items:", itemsRes.error.message);

  const orders = ordersRes.data && ordersRes.data.length > 0 ? ordersRes.data : demoOrders;
  const products = productsRes.data && productsRes.data.length > 0 ? productsRes.data : demoProducts;
  const items = itemsRes.data || [];

  const totalOrders = orders.length;
  const pct = (count) => (totalOrders === 0 ? 0 : Math.round((count / totalOrders) * 100));
  const websiteOrders = orders.filter((o) => o.order_method === "website").length;
  const whatsappOrders = orders.filter((o) => o.order_method === "whatsapp").length;
  const codOrders = orders.filter((o) => o.payment_method === "cod").length;
  const onlineOrders = orders.filter((o) => o.payment_method === "online").length;

  const soldByProduct = new Map();
  items.forEach((item) => {
    const current = soldByProduct.get(item.product_id) || {
      product_id: item.product_id,
      product_name: item.product_name,
      total_sold: 0,
    };
    current.total_sold += Number(item.quantity || 0);
    soldByProduct.set(item.product_id, current);
  });

  return {
    total_orders: totalOrders,
    revenue: orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    products_count: products.length,
    low_stock_count: products.filter((p) => {
      // Use actual column: stock (fallback to stock_quantity if added later)
      const stock = Number(p.stock_quantity ?? p.stock ?? 0);
      const threshold = Number(p.low_stock_threshold || 5);
      return stock > 0 && stock <= threshold;
    }).length,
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
