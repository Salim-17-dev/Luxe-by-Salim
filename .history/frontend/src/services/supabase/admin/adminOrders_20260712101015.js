import { supabase } from "../../../lib/supabaseClient";

function normalizeOrder(order) {
  if (!order) return null;
  return {
    ...order,
    // Normalize column names for the frontend
    shipping_fee: order.shipping_fee ?? order.shipping ?? 0,
    discount_amount: order.discount_amount ?? order.discount ?? 0,
    promo_code: order.promo_code ?? null,
    locale: order.locale ?? "fr",
    items: (order.items || []).map((i) => ({
      ...i,
      line_total: i.line_total ?? i.total_price ?? (i.unit_price * i.quantity),
    })),
  };
}

export async function fetchAdminOrders(params = {}) {
  let query = supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (params.search) {
    const term = `%${params.search}%`;
    query = query.or(`order_number.ilike.${term},customer_name.ilike.${term},customer_phone.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("[fetchAdminOrders] error:", error.message);
    return { data: [], meta: { total: 0, per_page: 15, current_page: 1, last_page: 1 } };
  }

  const normalized = (data || []).map(normalizeOrder);
  const perPage = Number(params.per_page || 15);
  const total = normalized.length;
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;

  return {
    data: normalized.slice(start, start + perPage),
    meta: { total, per_page: perPage, current_page: page, last_page: Math.ceil(total / perPage) || 1 },
  };
}

export async function createAdminOrder(payload) {
  const { createOrderRecord } = await import("../orders.js");
  return createOrderRecord(payload);
}

export async function fetchAdminOrder(id) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[fetchAdminOrder] error:", error.message);
    return null;
  }

  if (!data) return null;
  return normalizeOrder(data);
}

export async function updateOrderStatus(id, status) {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("*, items:order_items(*)")
    .single();

  if (error) throw error;
  return normalizeOrder(data);
}
