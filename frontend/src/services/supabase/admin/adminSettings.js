import { supabase } from "../../../lib/supabaseClient";

export async function fetchAdminSettings() {
  const { data, error } = await supabase.from("settings").select("*");
  if (error) {
    console.warn("[fetchAdminSettings] error:", error.message);
    // Return defaults
    return {
      flat_shipping_rate: "30",
      free_shipping_threshold: "500",
      whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || "212702749209",
      instagram_url: import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/luxebysalim.ma",
      facebook_url: import.meta.env.VITE_FACEBOOK_URL || "https://facebook.com/luxebysalim.ma",
      tiktok_url: import.meta.env.VITE_TIKTOK_URL || "https://tiktok.com/@luxebysalim.ma",
    };
  }

  const mapped = {};
  (data || []).forEach((row) => {
    const k = row.key || row.name || row.setting_key;
    const v = row.value || row.setting_value || row.val;
    if (k) mapped[k] = v;
  });

  return {
    flat_shipping_rate: "30",
    free_shipping_threshold: "500",
    instagram_url: import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/luxebysalim.ma",
    facebook_url: import.meta.env.VITE_FACEBOOK_URL || "https://facebook.com/luxebysalim.ma",
    tiktok_url: import.meta.env.VITE_TIKTOK_URL || "https://tiktok.com/@luxebysalim.ma",
    ...mapped,
    // This contact is controlled by the deployment configuration, not an old stored setting.
    whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || "212702749209",
  };
}

export async function updateSettings(payload) {
  // Since the settings table may not have key/value columns yet,
  // store in localStorage as fallback and try DB insert
  for (const [key, value] of Object.entries(payload)) {
    const { error } = await supabase
      .from("settings")
      .upsert({ key, value: value === null ? null : String(value) }, { onConflict: "key" });

    if (error) {
      // If upsert fails (column doesn't exist), just log it
      console.warn(`[updateSettings] Could not save ${key}:`, error.message);
    }
  }

  return fetchAdminSettings();
}

export async function updateAdminSettings(payload) {
  return updateSettings(payload);
}
