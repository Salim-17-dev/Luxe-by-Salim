/**
 * Deep schema inspector using Supabase REST API + information_schema
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_SERVICE_KEY = ""; // We'll use anon key and try rpc
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function main() {
  console.log("\n=== TESTING RLS BYPASS WITH RPC ===\n");
  
  // Try calling information_schema via rpc or direct REST
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_schema`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: "{}"
  });
  console.log("rpc get_schema status:", res.status);
  
  // Try to list all tables via information_schema
  const { data: tables, error: tablesErr } = await supabase
    .from("information_schema.tables")
    .select("table_name")
    .eq("table_schema", "public");
  
  if (!tablesErr) {
    console.log("\nTables found:", tables?.map(t => t.table_name).join(", "));
  } else {
    console.log("information_schema error:", tablesErr.message);
  }
  
  // Try direct REST API to inspect columns
  const TABLES_TO_CHECK = ["settings", "delivery_estimates", "instagram_posts", "categories", "products", "banners"];
  
  console.log("\n=== COLUMN DISCOVERY VIA REST API ===\n");
  
  for (const tbl of TABLES_TO_CHECK) {
    // Use the /rest/v1/<table>?limit=0 trick which returns column info in headers
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${tbl}?limit=1&select=*`, {
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "Accept": "application/json",
        "Prefer": "return=representation"
      }
    });
    
    const status = r.status;
    let body = "";
    try { body = await r.text(); } catch {}
    
    // Check range header
    const range = r.headers.get("content-range");
    console.log(`${tbl}: status=${status}, content-range=${range}`);
    
    if (body && body !== "[]" && body !== "" && !body.startsWith("{\"hint\"")) {
      try {
        const parsed = JSON.parse(body);
        if (Array.isArray(parsed) && parsed.length > 0) {
          console.log(`  columns: ${Object.keys(parsed[0]).join(", ")}`);
        }
      } catch {}
    } else if (body.includes("hint") || body.includes("message")) {
      try {
        const parsed = JSON.parse(body);
        console.log(`  error: ${parsed.message || parsed.hint}`);
      } catch {}
    }
  }
  
  // Check RLS policies
  console.log("\n=== TESTING INSERT WITH RLS ===\n");
  
  // Try with different approaches
  // 1. Check if the anon key allows INSERT on categories
  const { error: rlsErr } = await supabase
    .from("categories")
    .select("id")
    .limit(1);
  
  console.log("SELECT categories:", rlsErr ? rlsErr.message : "✓ allowed");
  
  // 2. Try a settings insert with various column combos
  const settingsAttempts = [
    { key: "x", value: "x" },
    { setting_key: "x", setting_value: "x" },
    { name: "x", value: "x" },
    { id: 1, key: "x", value: "x" },
  ];
  
  for (const attempt of settingsAttempts) {
    const { error } = await supabase.from("settings").insert(attempt);
    console.log(`settings attempt ${JSON.stringify(Object.keys(attempt))}: ${error ? error.message.substring(0, 80) : "✓"}`);
  }
  
  // Check what columns we can access in product_images
  console.log("\n=== CHECK SERVICE ROLE NEEDED ===");
  console.log("The anon key cannot bypass RLS.");
  console.log("Need SUPABASE_SERVICE_ROLE_KEY from: https://supabase.com/dashboard/project/epzjkxslcqhaexipxxzf/settings/api");
}

main().catch(console.error);
