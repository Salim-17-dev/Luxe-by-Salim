import { supabase } from "../../../lib/supabaseClient";
import { demoPromoCodes } from "../demoData";

export async function fetchAdminPromoCodes() {
  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.warn("[fetchAdminPromoCodes] error, using demo promos:", error.message);
    return (demoPromoCodes || []).map((p, idx) => ({
      id: p.id ?? -(1000 + idx),
      code: p.code,
      discount_type: p.type,
      discount_value: p.value,
      used_count: 0,
      is_active: true,
      created_at: null,
      type: p.type,
      value: p.value,
      times_used: 0,
      min_order_amount: p.min_order_amount ?? null,
    }));
  }

  if (!data || data.length === 0) {
    return (demoPromoCodes || []).map((p, idx) => ({
      id: p.id ?? -(1000 + idx),
      code: p.code,
      discount_type: p.type,
      discount_value: p.value,
      used_count: 0,
      is_active: true,
      created_at: null,
      type: p.type,
      value: p.value,
      times_used: 0,
      min_order_amount: p.min_order_amount ?? null,
    }));
  }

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
