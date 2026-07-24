import { supabase } from "../../lib/supabaseClient";
import { demoDeliveryEstimates } from "./demoData";

export async function fetchDeliveryEstimates() {
  const { data, error } = await supabase
    .from("delivery_estimates")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) {
    console.warn("[fetchDeliveryEstimates] falling back to demo data:", error?.message || "No delivery estimates");
    return { data: demoDeliveryEstimates };
  }

  const mapped = (data || []).map((row) => ({
    id: row.id,
    city: row.city,
    courier: row.courier || row.shipping_partner || row.courier_name || "Standard",
    // Convert estimated_days to hours if min/max_hours not available
    min_hours:
      row.min_hours ??
      (row.min_days != null
        ? row.min_days * 24
        : row.estimated_days != null
        ? row.estimated_days * 24
        : 24),
    max_hours:
      row.max_hours ??
      (row.max_days != null
        ? row.max_days * 24
        : row.estimated_days != null
        ? (row.estimated_days + 1) * 24
        : 72),
  }));

  return { data: mapped };
}
