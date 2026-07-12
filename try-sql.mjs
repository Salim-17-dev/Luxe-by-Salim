/**
 * Run SQL migrations via Supabase Management API
 * Requires service role key or management token
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Try to run SQL via a custom RPC that might exist
async function tryExecSQL(sql) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ sql })
  });
  const body = await r.text();
  return { status: r.status, body };
}

// Try the query rpc
async function tryQuery(sql) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/query`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query: sql })
  });
  const body = await r.text();
  return { status: r.status, body };
}

async function main() {
  // Check what RPC functions exist
  console.log("Testing exec_sql rpc:", await tryExecSQL("SELECT 1"));
  console.log("Testing query rpc:", await tryQuery("SELECT 1"));
  
  // Try direct postgres API
  const r = await fetch(`${SUPABASE_URL}/pg/query`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query: "SELECT 1" })
  });
  console.log("pg/query:", r.status, await r.text().then(t => t.substring(0, 200)));
}

main().catch(console.error);
