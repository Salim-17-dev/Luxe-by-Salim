import { createClient } from "@supabase/supabase-js";
const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function tryCol(table, col) {
  const { error } = await supabase.from(table).select(col).limit(1);
  return !error;
}

async function main() {
  // delivery_estimates - probe more columns
  console.log("\n=== delivery_estimates EXTRA ===");
  const deCols = [
    "estimated_days", "days", "hours", "delivery_time", "time",
    "service", "partner", "zone", "region", "cost", "fee", "price",
    "description", "name", "label"
  ];
  for (const col of deCols) {
    const ok = await tryCol("delivery_estimates", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // categories - probe more
  console.log("\n=== categories EXTRA ===");
  const catCols2 = [
    "parent", "category_id", "order", "position", "enabled", "status"
  ];
  for (const col of catCols2) {
    const ok = await tryCol("categories", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // settings - probe ALL common alternatives
  console.log("\n=== settings EXTRA ===");
  const settingsCols = [
    "key", "value", "val", "option_name", "option_value", 
    "setting_name", "setting_value", "code", "content",
    "title", "text", "body", "meta", "payload", "json_value",
    "string_value", "int_value", "bool_value"
  ];
  for (const col of settingsCols) {
    const ok = await tryCol("settings", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // order_items - get more
  console.log("\n=== order_items EXTRA ===");
  const oiCols2 = [
    "amount", "total_price", "item_total", "row_total", "subtotal",
    "line_price", "extended_price", "item_price", "cost"
  ];
  for (const col of oiCols2) {
    const ok = await tryCol("order_items", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // orders - more
  console.log("\n=== orders EXTRA ===");
  const ordersCols2 = [
    "shipping_amount", "shipping_cost", "delivery_fee",
    "coupon_code", "coupon", "voucher", "promo", 
    "currency", "language", "lang", "ip", "user_agent",
    "user_id", "guest"
  ];
  for (const col of ordersCols2) {
    const ok = await tryCol("orders", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // product_images - more
  console.log("\n=== product_images EXTRA ===");
  const piCols2 = [
    "featured", "main", "cover", "thumb", "thumbnail", "alt",
    "width", "height", "size", "type"
  ];
  for (const col of piCols2) {
    const ok = await tryCol("product_images", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // products - more
  console.log("\n=== products EXTRA ===");
  const prodCols2 = [
    "sale_price", "regular_price", "market_price", "old_price",
    "stock_status", "in_stock", "manage_stock",
    "weight", "dimensions", "brand", "material", "gender",
    "featured_image", "thumbnail", "gallery",
    "rating", "reviews_count", "views", "sales_count",
    "badge", "tag", "type", "status"
  ];
  for (const col of prodCols2) {
    const ok = await tryCol("products", col);
    if (ok) console.log(`  ✓ ${col}`);
  }

  // banners - more
  console.log("\n=== banners EXTRA ===");
  const bannerCols2 = [
    "button_text", "button_url", "cta", "cta_text", "cta_url",
    "href", "target", "description", "text", "color", "bg_color",
    "position", "page", "mobile_image"
  ];
  for (const col of bannerCols2) {
    const ok = await tryCol("banners", col);
    if (ok) console.log(`  ✓ ${col}`);
  }
}

main().catch(console.error);
