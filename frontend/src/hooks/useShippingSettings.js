import { useEffect, useState } from "react";
import { fetchSettings } from "../services/supabase/settings";

export function useShippingSettings() {
  const [settings, setSettings] = useState({ flat_shipping_rate: 30, free_shipping_threshold: 500 });

  useEffect(() => {
    fetchSettings().then(setSettings);
  }, []);

  return {
    flatRate: Number(settings.flat_shipping_rate || 0),
    freeShippingThreshold: Number(settings.free_shipping_threshold || 0),
  };
}
