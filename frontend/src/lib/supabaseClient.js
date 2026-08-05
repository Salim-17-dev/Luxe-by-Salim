import { createClient } from "@supabase/supabase-js";
import { wrapSupabaseWithDebug } from "./debugLogger";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://epzjkxslcqhaexipxxzf.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const _rawSupabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: "bellacheck-admin-auth",
    detectSessionInUrl: false,
  },
});

// Proxy de diagnostic — aucune logique métier modifiée
export const supabase = wrapSupabaseWithDebug(_rawSupabase);

// Expose the client for console debugging in development only
if (import.meta.env.DEV && typeof window !== "undefined") {
  window.supabase = supabase;
}

