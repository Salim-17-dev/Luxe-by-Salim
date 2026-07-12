/**
 * Apply schema migration via Supabase Management API
 * Uses the project-level API  
 */

const PROJECT_ID = "epzjkxslcqhaexipxxzf";
const SUPABASE_URL = `https://${PROJECT_ID}.supabase.co`;
const ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";

// The anon key itself might be a JWT — let's decode it to check
function decodeJWT(token) {
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
      return payload;
    }
  } catch {}
  return null;
}

async function tryMgmtAPI(sql) {
  // Try Supabase management API (requires access token, not anon key)
  const r = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_ID}/database/query`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query: sql })
  });
  return { status: r.status, body: await r.text() };
}

async function tryPgRESTDirect(sql) {
  // Try postgres REST endpoint
  const r = await fetch(`${SUPABASE_URL}/pg`, {
    method: "POST",
    headers: {
      "apikey": ANON_KEY,
      "Authorization": `Bearer ${ANON_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query: sql })
  });
  return { status: r.status, body: await r.text() };
}

async function main() {
  console.log("Anon key decoded:", decodeJWT(ANON_KEY));
  
  console.log("\nTrying management API...");
  console.log(await tryMgmtAPI("SELECT 1 as test"));
  
  console.log("\nTrying /pg direct...");
  console.log(await tryPgRESTDirect("SELECT 1 as test"));
  
  // The anon key starts with 'sb_publishable_' which is NOT a JWT
  // It's a Supabase publishable key format
  console.log("\n\nKey format: not a JWT (starts with sb_publishable_)");
  console.log("We cannot execute DDL with the anon key.");
  console.log("Need to adapt the frontend code to match actual DB schema.");
}

main().catch(console.error);
