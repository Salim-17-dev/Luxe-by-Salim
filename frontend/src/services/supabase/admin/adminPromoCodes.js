import { supabase } from "../../../lib/supabaseClient";

export async function fetchAdminPromoCodes() {
  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map((p) => ({
    ...p,
    type: p.discount_type,
    value: p.discount_value,
    times_used: p.used_count,
    min_order_amount: null,
  }));
}

export async function createPromoCode(payload) {
  const { data, error } = await supabase
    .from("promo_codes")
    .insert([{
      code: payload.code.toUpperCase(),
      discount_type: payload.type,
      discount_value: Number(payload.value),
      expires_at: payload.expires_at || null,
      usage_limit: payload.usage_limit ? Number(payload.usage_limit) : null,
      is_active: payload.is_active,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updatePromoCode(id, payload) {
  const { data, error } = await supabase
    .from("promo_codes")
    .update({
      code: payload.code.toUpperCase(),
      discount_type: payload.type,
      discount_value: Number(payload.value),
      expires_at: payload.expires_at || null,
      usage_limit: payload.usage_limit ? Number(payload.usage_limit) : null,
      is_active: payload.is_active,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deletePromoCode(id) {
  const { error } = await supabase.from("promo_codes").delete().eq("id", id);
  if (error) throw error;
}
