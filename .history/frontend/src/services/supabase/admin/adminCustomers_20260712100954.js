import { supabase } from "../../../lib/supabaseClient";

export async function fetchAdminCustomers() {
  const { data, error } = await supabase
    .from("orders")
    .select("customer_name, customer_phone, total, created_at")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[fetchAdminCustomers] error:", error.message);
    return [];
  }

  const customersByPhone = new Map();

  data.forEach((order) => {
    const phone = order.customer_phone;
    if (!phone) return;

    const current = customersByPhone.get(phone) || {
      customer_name: order.customer_name,
      customer_phone: phone,
      orders_count: 0,
      total_spent: 0,
      last_order_at: order.created_at,
    };

    current.orders_count += 1;
    current.total_spent += Number(order.total || 0);

    if (new Date(order.created_at) > new Date(current.last_order_at)) {
      current.customer_name = order.customer_name;
      current.last_order_at = order.created_at;
    }

    customersByPhone.set(phone, current);
  });

  return Array.from(customersByPhone.values()).sort(
    (a, b) => new Date(b.last_order_at) - new Date(a.last_order_at)
  );
}

export async function fetchAdminCustomer(phone) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("customer_phone", phone)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[fetchAdminCustomer] error:", error.message);
    return { data: [] };
  }
  return { data };
}
