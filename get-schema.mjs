/**
 * Full column discovery — test every possible column name
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ALL_POSSIBLE_COLS = [
  "id", "created_at", "updated_at", "is_active", "active",
  // categories
  "name", "slug", "parent_id", "display_order", "order", "description", "image_url", "image", "icon",
  // products
  "category_id", "price", "compare_at_price", "sale_price", "original_price",
  "stock_quantity", "stock", "quantity", "low_stock_threshold",
  "is_featured", "featured", "is_trending", "trending", "is_new_arrival", "new_arrival",
  "is_best_seller", "best_seller", "is_new", "is_sale",
  "sku", "code", "barcode", "color", "colours",
  "labels", "tags", "badge",
  "view_count", "views", "sold_count",
  "short_description", "excerpt", "summary",
  "weight", "dimensions",
  // settings
  "key", "value", "setting_key", "setting_value", "config_key", "config_value",
  "type", "label",
  // delivery
  "city", "wilaya", "region", "courier", "provider", "company", "carrier",
  "min_hours", "max_hours", "min_days", "max_days", "days", "hours", "estimate",
  // instagram
  "image_path", "image_url", "url", "link_url", "post_url", "link", "href",
  "caption", "alt",
  // banners
  "title", "subtitle", "image_path", "image_url", "link_url", "btn_text", "button_text",
  "text_color", "bg_color", "overlay",
  // promo
  "discount", "discount_type", "discount_value",
  "expires_at", "expiry_date", "valid_until",
  "usage_limit", "max_uses", "times_used", "used_count",
  "min_order_amount", "min_amount", "minimum_order",
  // orders
  "order_number", "customer_name", "customer_email", "customer_phone",
  "customer_city", "customer_address",
  "subtotal", "shipping_fee", "shipping_cost", "discount_amount",
  "total", "grand_total", "amount",
  "status", "payment_status", "payment_method",
  "order_method", "source",
  "promo_code", "notes", "locale",
  // order_items
  "order_id", "product_id", "product_name",
  "unit_price", "quantity", "line_total",
  // contact
  "email", "phone", "subject", "message", "is_read", "read",
  // product_images
  "path", "url", "src",
  "product_id", "display_order", "is_primary", "primary", "alt_text",
];

const TABLES = [
  "settings", "delivery_estimates", "instagram_posts", "categories",
  "products", "banners", "promo_codes", "product_images",
  "orders", "order_items", "contact_messages"
];

async function findColumns(table) {
  const found = [];
  
  // Use batch requests to speed things up
  const BATCH_SIZE = 10;
  const uniqueCols = [...new Set(ALL_POSSIBLE_COLS)];
  
  for (let i = 0; i < uniqueCols.length; i += BATCH_SIZE) {
    const batch = uniqueCols.slice(i, i + BATCH_SIZE);
    const promises = batch.map(async (col) => {
      const { error } = await supabase.from(table).select(col).limit(0);
      if (!error || (!error.message.includes("does not exist") && !error.message.includes("schema cache"))) {
        return col;
      }
      return null;
    });
    const results = await Promise.all(promises);
    found.push(...results.filter(Boolean));
  }
  
  return found;
}

async function main() {
  console.log("\n=== FULL COLUMN DISCOVERY ===\n");
  
  const schema = {};
  for (const table of TABLES) {
    process.stdout.write(`Probing ${table}...`);
    schema[table] = await findColumns(table);
    console.log(` [${schema[table].join(", ")}]`);
  }
  
  console.log("\n\n=== FINAL SCHEMA ===\n");
  console.log(JSON.stringify(schema, null, 2));
}

main().catch(console.error);
