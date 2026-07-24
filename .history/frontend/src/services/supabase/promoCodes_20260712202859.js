import { supabase } from "../../lib/supabaseClient";
import { demoPromoCodes } from "./demoData";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

export async function validatePromoCode(code, subtotal) {
  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .eq("is_active", true)
    .ilike("code", code)
    .maybeSingle();

  if (error || !data || data.length === 0) {
    const fallback = demoPromoCodes.find((p) => p.code.toLowerCase() === code.toLowerCase());
    if (!fallback) {
      throw {
        response: {
          status: 422,
          data: { errors: { code: ["Code promo invalide."] } },
        },
      };
    }
    return {
      code: fallback.code,
      type: fallback.type,
      value: fallback.value,
      discount_amount: fallback.type === "percentage" ? Math.round(subtotal * (fallback.value / 100) * 100) / 100 : fallback.value,
    };
  }

  const now = new Date();
  if (data.expires_at && new Date(data.expires_at) < now) {
    throw {
      response: {
        status: 422,
        data: { errors: { code: ["Code promo expiré."] } },
      },
    };
  }

  const timesUsed = Number(data.used_count || data.times_used || 0);
  const usageLimit = data.usage_limit != null ? Number(data.usage_limit) : null;
  if (usageLimit !== null && timesUsed >= usageLimit) {
    throw {
      response: {
        status: 422,
        data: { errors: { code: ["Usage limite de ce code promo atteint."] } },
      },
    };
  }

  // Support both column naming conventions
  const discountType = data.discount_type || data.type;
  const discountValue = Number(data.discount_value ?? data.value ?? 0);
  const minAmount = Number(data.min_order_amount ?? data.min_amount ?? 0);

  if (minAmount > 0 && subtotal < minAmount) {
    throw {
      response: {
        status: 422,
        data: {
          errors: { code: [`Le montant minimum d'achat est de ${minAmount} DH.`] },
        },
      },
    };
  }

  let discount_amount = 0;
  if (discountType === "percentage") {
    discount_amount = Math.round(subtotal * (discountValue / 100) * 100) / 100;
  } else {
    discount_amount = discountValue;
  }
  discount_amount = Math.min(discount_amount, subtotal);

  return {
    code: data.code,
    type: discountType,
    value: discountValue,
    discount_amount,
  };
}

export async function fetchActivePromotions() {
  const now = new Date().toISOString();
  // Select all columns to avoid failures if the schema doesn't include some fields.
  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .eq("is_active", true)
    .or(`expires_at.gt.${now},expires_at.is.null`);

  if (error || !data || data.length === 0) {
    console.warn("[fetchActivePromotions] falling back to demo data:", error?.message || "No promo codes");
    return demoPromoCodes;
  }

  const usable = (data || []).filter((p) => {
    const used = Number(p.used_count ?? p.times_used ?? 0);
    return p.usage_limit == null || used < Number(p.usage_limit);
  });

  return usable.map((p) => ({
    code: p.code,
    type: p.discount_type || p.type || "percentage",
    value: Number(p.discount_value ?? p.value ?? 0),
    min_order_amount: p.min_order_amount != null
      ? Number(p.min_order_amount)
      : p.min_amount != null
      ? Number(p.min_amount)
      : null,
  }));
}
