/**
 * Fine-grained column probe for tables that need more investigation
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function tryCol(table, col) {
  const { error } = await supabase.from(table).select(col).limit(1);
  if (error) return false;
  return true;
}

async function discoverCols(table, candidates) {
  const found = [];
  for (const col of candidates) {
    const ok = await tryCol(table, col);
    console.log(`  ${table}.${col}: ${ok ? "✓" : "✗"}`);
    if (ok) found.push(col);
  }
  return found;
}

async function main() {
  // settings
  console.log("\n=== settings ===");
  await discoverCols("settings", [
    "id", "key", "value", "name", "setting_key", "setting_value", 
    "slug", "data", "config_key", "config_value", "label",
    "created_at", "updated_at", "group"
  ]);

  // categories
  console.log("\n=== categories ===");
  await discoverCols("categories", [
    "id", "name", "slug", "parent_id", "is_active", "display_order",
    "active", "sort_order", "image", "description", "created_at"
  ]);

  // products - we know id,name,slug,price,stock work
  console.log("\n=== products ===");
  await discoverCols("products", [
    "id", "name", "slug", "price", "stock",
    "stock_quantity", "category_id", "is_active", "is_featured", "is_trending",
    "is_new_arrival", "is_best_seller", "view_count", "low_stock_threshold",
    "compare_at_price", "color", "labels", "sku", "description",
    "active", "featured", "trending", "quantity", "discount_price",
    "original_price", "category", "tags", "images", "created_at"
  ]);

  // product_images
  console.log("\n=== product_images ===");
  await discoverCols("product_images", [
    "id", "product_id", "path", "url", "image_path", "image_url",
    "display_order", "sort_order", "is_primary", "primary",
    "file_path", "filename", "position", "created_at"
  ]);

  // banners
  console.log("\n=== banners ===");
  await discoverCols("banners", [
    "id", "title", "subtitle", "image_path", "image_url", "image",
    "link_url", "link", "url", "display_order", "sort_order",
    "is_active", "active", "created_at"
  ]);

  // instagram_posts
  console.log("\n=== instagram_posts ===");
  await discoverCols("instagram_posts", [
    "id", "image_path", "image_url", "image", "url",
    "link_url", "link", "display_order", "sort_order",
    "is_active", "active", "caption", "created_at"
  ]);

  // orders - we know id,order_number,customer_name,total,status work
  console.log("\n=== orders ===");
  await discoverCols("orders", [
    "id", "order_number", "customer_name", "customer_phone", "customer_city",
    "customer_address", "total", "subtotal", "shipping_fee", "discount_amount",
    "promo_code", "payment_method", "payment_status", "order_method",
    "status", "locale", "notes", "created_at",
    "shipping", "discount", "code", "method", "source"
  ]);

  // order_items
  console.log("\n=== order_items ===");
  await discoverCols("order_items", [
    "id", "order_id", "product_id", "product_name", "unit_price",
    "quantity", "line_total", "total", "price", "name",
    "created_at", "subtotal"
  ]);

  // delivery_estimates
  console.log("\n=== delivery_estimates ===");
  await discoverCols("delivery_estimates", [
    "id", "city", "courier", "courier_name", "min_hours", "max_hours",
    "min_days", "max_days", "display_order", "sort_order", "is_active",
    "active", "created_at", "shipping_partner"
  ]);

  // promo_codes
  console.log("\n=== promo_codes ===");
  await discoverCols("promo_codes", [
    "id", "code", "type", "discount_type", "value", "discount_value",
    "amount", "percentage", "min_order_amount", "min_amount",
    "usage_limit", "max_uses", "times_used", "used_count",
    "is_active", "active", "expires_at", "expiry", "created_at"
  ]);
}

main().catch(console.error);
