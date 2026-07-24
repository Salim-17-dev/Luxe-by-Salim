import { supabase } from "../../../lib/supabaseClient";

function normalizePromoCode(promo) {
  const now = new Date();
  const isExpired = promo.expires_at && new Date(promo.expires_at) < now;
  const usedCount = Number(promo.used_count ?? promo.times_used ?? 0);
  const usageLimit = promo.usage_limit != null ? Number(promo.usage_limit) : null;
  const remainingUses = usageLimit == null ? null : Math.max(usageLimit - usedCount, 0);

  return {
    ...promo,
    type: promo.discount_type || promo.type || "percentage",
    value: promo.discount_value ?? promo.value ?? 0,
    times_used: usedCount,
    min_order_amount: promo.min_order_amount ?? promo.min_amount ?? 0,
    is_active: promo.is_active ?? true,
    status: promo.is_active === false ? "disabled" : isExpired ? "expired" : "active",
    remaining_uses: remainingUses,
  };
}

export async function fetchAdminPromoCodes() {
  const { data, error } = await supabase.from("promo_codes").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(normalizePromoCode);
}

export async function createPromoCode(payload) {
  const { data, error } = await supabase
    .from("promo_codes")
    .insert([{
      code: String(payload.code || "").toUpperCase(),
      discount_type: payload.type,
      discount_value: Number(payload.value || 0),
      expires_at: payload.expires_at || null,
      usage_limit: payload.usage_limit ? Number(payload.usage_limit) : null,
      is_active: payload.is_active,
      min_order_amount: payload.min_order_amount ? Number(payload.min_order_amount) : 0,
    }])
    .select()
    .single();

  if (error) throw error;
  return normalizePromoCode(data);
}

export async function updatePromoCode(id, payload) {
  const { data, error } = await supabase
    .from("promo_codes")
    .update({
      code: String(payload.code || "").toUpperCase(),
      discount_type: payload.type,
      discount_value: Number(payload.value || 0),
      expires_at: payload.expires_at || null,
      usage_limit: payload.usage_limit ? Number(payload.usage_limit) : null,
      is_active: payload.is_active,
      min_order_amount: payload.min_order_amount ? Number(payload.min_order_amount) : 0,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return normalizePromoCode(data);
}

export async function deletePromoCode(id) {
  const { error } = await supabase.from("promo_codes").delete().eq("id", id);
  if (error) throw error;
}
