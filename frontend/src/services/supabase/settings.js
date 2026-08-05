import { supabase } from "../../lib/supabaseClient";
import { demoSettings } from "./demoData";

export async function fetchSettings() {
  const { data, error } = await supabase.from("settings").select("*");

  // Always return defaults — supplement with DB data if available
  const defaults = {
    flat_shipping_rate: "30",
    free_shipping_threshold: "500",
    whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || "212702749209",
    instagram_url: import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/luxebysalim.ma",
    facebook_url: import.meta.env.VITE_FACEBOOK_URL || "https://facebook.com/luxebysalim.ma",
    tiktok_url: import.meta.env.VITE_TIKTOK_URL || "https://tiktok.com/@luxebysalim.ma",
  };

  if (error || !data || data.length === 0) {
    return { ...defaults, ...demoSettings };
  }

  const mapped = {};
  (data || []).forEach((row) => {
    const k = row.key || row.name || row.setting_key;
    const v = row.value || row.setting_value || row.val;
    if (k) mapped[k] = v;
  });

  return {
    ...defaults,
    ...mapped,
    // Keep public WhatsApp links aligned with the configured business number.
    whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || "212702749209",
  };
}
