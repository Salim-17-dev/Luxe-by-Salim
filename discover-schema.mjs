/**
 * Deep schema discovery using REST API / PostgREST reflection
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const TABLES = [
  "users", "products", "product_images", "categories", "banners",
  "promo_codes", "orders", "order_items", "contact_messages",
  "delivery_estimates", "instagram_posts", "settings",
  "password_reset_tokens", "personal_access_tokens"
];

async function getColumns(table) {
  // Method 1: Get a row and see keys
  const { data, error } = await supabase.from(table).select("*").limit(1);
  if (!error && data && data.length > 0) {
    return { cols: Object.keys(data[0]), sample: data[0] };
  }
  
  // Method 2: Use PostgREST OpenAPI spec
  const r = await fetch(`${SUPABASE_URL}/rest/v1/?select=${table}`, {
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    }
  });
  
  // Method 3: HEAD request with * select to get column names from content-type
  const r2 = await fetch(`${SUPABASE_URL}/rest/v1/${table}?limit=0&select=*`, {
    method: "HEAD",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    }
  });

  return { cols: [], error: error?.message };
}

async function getOpenApiSpec() {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/`, {
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Accept": "application/openapi+json"
    }
  });
  return r.json();
}

async function main() {
  console.log("\n=== FETCHING OPENAPI SPEC ===\n");
  
  try {
    const spec = await getOpenApiSpec();
    if (spec.definitions) {
      for (const table of TABLES) {
        const def = spec.definitions[table];
        if (def && def.properties) {
          const cols = Object.keys(def.properties);
          console.log(`\n${table} columns:`);
          for (const col of cols) {
            const prop = def.properties[col];
            console.log(`  - ${col}: ${prop.type || prop.format || JSON.stringify(prop)}`);
          }
        } else {
          console.log(`\n${table}: NOT FOUND in definitions`);
        }
      }
    } else {
      console.log("No definitions in spec:", JSON.stringify(spec).substring(0, 500));
    }
  } catch (e) {
    console.error("OpenAPI spec error:", e.message);
  }

  console.log("\n=== FETCHING SAMPLE ROWS ===\n");
  for (const table of TABLES) {
    const result = await getColumns(table);
    if (result.cols.length > 0) {
      console.log(`\n${table}: [${result.cols.join(", ")}]`);
    } else {
      console.log(`${table}: ${result.error || "no data / empty"}`);
    }
  }
}

main().catch(console.error);
