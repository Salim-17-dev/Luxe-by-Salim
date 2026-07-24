import { supabase } from "../../../lib/supabaseClient";

export async function fetchAdminContactMessages() {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[fetchAdminContactMessages] error:", error.message);
    return [];
  }
  return data || [];
}

export async function markContactMessageRead(id) {
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ is_read: true })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
