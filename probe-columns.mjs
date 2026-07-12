/**
 * Probe actual column names for each table via targeted insert probes
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function trySelect(table, columns) {
  const { data, error } = await supabase.from(table).select(columns.join(",")).limit(1);
  if (error) return { ok: false, msg: error.message };
  return { ok: true, data };
}

async function main() {
  console.log("\n=== PROBING ACTUAL COLUMN NAMES ===\n");
  
  // settings table
  const settingsCandidates = [
    ["id", "key", "value"],
    ["id", "setting_key", "setting_value"],
    ["id", "name", "value"],
    ["id", "slug", "value"],
    ["id", "key", "data"],
  ];
  console.log("=== settings ===");
  for (const cols of settingsCandidates) {
    const r = await trySelect("settings", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 100)}`);
    if (r.ok) break;
  }
  
  // Try a raw select * 
  const { data: rawSettings, error: rawErr } = await supabase.rpc("exec_sql", { 
    sql: "SELECT column_name FROM information_schema.columns WHERE table_name='settings' AND table_schema='public'" 
  });
  if (!rawErr) console.log("settings cols via rpc:", rawSettings);
  
  // Check categories columns
  console.log("\n=== categories ===");
  const catCols = [
    ["id", "name", "slug", "parent_id", "is_active", "display_order"],
    ["id", "name", "slug", "parent_id", "active", "sort_order"],
    ["id", "title", "slug"],
  ];
  for (const cols of catCols) {
    const r = await trySelect("categories", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 100)}`);
    if (r.ok) break;
  }
  
  // products
  console.log("\n=== products ===");
  const prodCols = [
    ["id", "name", "slug", "price", "stock_quantity", "category_id", "is_active", "is_featured", "is_trending", "view_count", "is_new_arrival", "is_best_seller", "low_stock_threshold", "compare_at_price", "color", "labels", "sku", "description"],
    ["id", "name", "slug", "price", "stock_quantity", "category_id", "is_active", "is_featured"],
    ["id", "name", "slug", "price", "stock"],
  ];
  for (const cols of prodCols) {
    const r = await trySelect("products", cols);
    console.log(`  [${cols.slice(0,6).join(",")}...]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // product_images
  console.log("\n=== product_images ===");
  const imgCols = [
    ["id", "product_id", "path", "display_order", "is_primary"],
    ["id", "product_id", "url", "sort_order", "is_primary"],
    ["id", "product_id", "image_path", "display_order", "is_primary"],
  ];
  for (const cols of imgCols) {
    const r = await trySelect("product_images", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // banners
  console.log("\n=== banners ===");
  const bannerCols = [
    ["id", "title", "subtitle", "image_path", "link_url", "display_order", "is_active"],
    ["id", "title", "image_path", "link_url", "sort_order", "is_active"],
  ];
  for (const cols of bannerCols) {
    const r = await trySelect("banners", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // instagram_posts
  console.log("\n=== instagram_posts ===");
  const igCols = [
    ["id", "image_path", "link_url", "display_order", "is_active"],
    ["id", "image_url", "link_url", "sort_order", "is_active"],
  ];
  for (const cols of igCols) {
    const r = await trySelect("instagram_posts", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }
  
  // orders
  console.log("\n=== orders ===");
  const orderCols = [
    ["id", "order_number", "customer_name", "customer_phone", "customer_city", "customer_address", "total", "subtotal", "shipping_fee", "discount_amount", "promo_code", "payment_method", "payment_status", "order_method", "status", "locale", "notes"],
    ["id", "order_number", "customer_name", "total", "status"],
  ];
  for (const cols of orderCols) {
    const r = await trySelect("orders", cols);
    console.log(`  [${cols.slice(0,5).join(",")}...]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // order_items
  console.log("\n=== order_items ===");
  const oiCols = [
    ["id", "order_id", "product_id", "product_name", "unit_price", "quantity", "line_total"],
    ["id", "order_id", "product_id", "name", "price", "quantity", "total"],
  ];
  for (const cols of oiCols) {
    const r = await trySelect("order_items", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // delivery_estimates
  console.log("\n=== delivery_estimates ===");
  const deCols = [
    ["id", "city", "courier", "min_hours", "max_hours", "display_order", "is_active"],
    ["id", "city", "courier", "min_days", "max_days", "is_active"],
  ];
  for (const cols of deCols) {
    const r = await trySelect("delivery_estimates", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // promo_codes
  console.log("\n=== promo_codes ===");
  const pcCols = [
    ["id", "code", "type", "value", "min_order_amount", "usage_limit", "times_used", "is_active", "expires_at"],
    ["id", "code", "type", "discount", "min_amount", "max_uses", "used_count", "is_active"],
  ];
  for (const cols of pcCols) {
    const r = await trySelect("promo_codes", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }

  // contact_messages
  console.log("\n=== contact_messages ===");
  const cmCols = [
    ["id", "name", "email", "phone", "subject", "message", "is_read"],
    ["id", "name", "email", "message", "read"],
  ];
  for (const cols of cmCols) {
    const r = await trySelect("contact_messages", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }
  
  // users
  console.log("\n=== users ===");
  const userCols = [
    ["id", "name", "email", "role", "created_at"],
    ["id", "email", "role"],
  ];
  for (const cols of userCols) {
    const r = await trySelect("users", cols);
    console.log(`  [${cols.join(",")}]: ${r.ok ? "✓ OK" : r.msg.substring(0, 120)}`);
    if (r.ok) break;
  }
}

main().catch(console.error);
