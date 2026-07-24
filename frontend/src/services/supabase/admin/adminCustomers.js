import { supabase } from "../../../lib/supabaseClient";

export async function fetchAdminCustomers(params = {}) {
  const { data, error } = await supabase.from("orders").select("customer_name, customer_phone, total, created_at, status").order("created_at", { ascending: false });
  if (error) throw error;

  const customersByPhone = new Map();
  const source = data || [];
  const search = String(params.search || "").trim().toLowerCase();
  const filter = params.filter || "all";

  source.forEach((order) => {
    const phone = String(order.customer_phone || "").trim();
    if (!phone) return;

    const customerName = String(order.customer_name || "").trim();
    if (search && !customerName.toLowerCase().includes(search) && !phone.toLowerCase().includes(search)) return;

    const current = customersByPhone.get(phone) || {
      customer_name: customerName,
      customer_phone: phone,
      orders_count: 0,
      total_spent: 0,
      last_order_at: order.created_at,
      last_status: order.status || null,
    };

    current.orders_count += 1;
    current.total_spent += Number(order.total || 0);
    current.last_status = order.status || current.last_status;

    if (new Date(order.created_at) > new Date(current.last_order_at)) {
      current.customer_name = customerName;
      current.last_order_at = order.created_at;
    }

    customersByPhone.set(phone, current);
  });

  let customers = Array.from(customersByPhone.values()).sort((a, b) => new Date(b.last_order_at) - new Date(a.last_order_at));

  if (filter === "with_orders") {
    customers = customers.filter((customer) => customer.orders_count > 0);
  } else if (filter === "high_value") {
    customers = customers.filter((customer) => customer.total_spent >= 500);
  }

  const perPage = Number(params.per_page || 8);
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;
  const paginated = customers.slice(start, start + perPage);

  return {
    data: paginated,
    meta: {
      total: customers.length,
      per_page: perPage,
      current_page: page,
      last_page: Math.max(1, Math.ceil(customers.length / perPage)),
    },
  };
}

export async function fetchAdminCustomer(phone) {
  const { data, error } = await supabase.from("orders").select("*, items:order_items(*)").eq("customer_phone", phone).order("created_at", { ascending: false });
  if (error) throw error;
  return { data: data || [] };
}
