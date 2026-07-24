import { supabase } from "../../../lib/supabaseClient";
import { demoOrders } from "../demoData";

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
    console.warn("[fetchAdminOrders] error, using demo orders:", error.message);
    const fallback = applyOrderFilters(demoOrders, params).map(normalizeOrder);
    return { data: fallback, meta: buildOrderMeta(fallback, params) };
  }

  const responseData = !data || data.length === 0 ? applyOrderFilters(demoOrders, params) : applyOrderFilters(data, params);
  const normalized = (responseData || []).map(normalizeOrder);
  const perPage = Number(params.per_page || 15);
  const total = normalized.length;
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;
  const sliced = normalized.slice(start, start + perPage);

  return {
    data: sliced,
    meta: {
      total,
      per_page: perPage,
      current_page: page,
      last_page: Math.ceil(total / perPage) || 1,
      from: total === 0 ? 0 : start + 1,
      to: start + sliced.length,
    },
  };
}

export async function createAdminOrder(payload) {
  const { createOrderRecord } = await import("../orders.js");
  return createOrderRecord(payload);
}

function applyOrderFilters(orders, params) {
  let filtered = Array.isArray(orders) ? [...orders] : [];
  if (params.status) {
    filtered = filtered.filter((order) => order.status === params.status);
  }
  if (params.search) {
    const term = params.search.toLowerCase();
    filtered = filtered.filter((order) =>
      String(order.order_number).toLowerCase().includes(term) ||
      String(order.customer_name).toLowerCase().includes(term) ||
      String(order.customer_phone).toLowerCase().includes(term)
    );
  }
  return filtered;
}

function buildOrderMeta(data, params) {
  const perPage = Number(params.per_page || 15);
  const total = data.length;
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;
  const sliced = data.slice(start, start + perPage);
  return {
    total,
    per_page: perPage,
    current_page: page,
    last_page: Math.ceil(total / perPage) || 1,
    from: total === 0 ? 0 : start + 1,
    to: start + sliced.length,
  };
}

export async function fetchAdminOrder(id) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.warn("[fetchAdminOrder] error:", error.message);
  }

  if (data) return normalizeOrder(data);

  const parsedId = Number(id);
  const fallbackOrder = demoOrders.find((order) => String(order.id) === String(id) || order.order_number === id || (Number.isInteger(parsedId) && order.id === parsedId));
  return fallbackOrder ? normalizeOrder(fallbackOrder) : null;
}

export async function updateOrderStatus(id, status) {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("*, items:order_items(*)")
    .single();

  if (error) {
    console.warn("[updateOrderStatus] error:", error.message);
    const parsedId = Number(id);
    if (Number.isInteger(parsedId) && parsedId < 0) {
      const fallbackOrder = demoOrders.find((order) => order.id === parsedId || String(order.id) === String(id));
      if (fallbackOrder) {
        return normalizeOrder({ ...fallbackOrder, status });
      }
    }
    throw error;
  }

  return normalizeOrder(data);
}
