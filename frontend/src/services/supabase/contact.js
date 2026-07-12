import { supabase } from "../../lib/supabaseClient";

export async function sendContactMessage(payload) {
  const { data, error } = await supabase
    .from("contact_messages")
    .insert([{
      name: payload.name,
      email: payload.email || null,
      phone: payload.phone || null,
      subject: payload.subject || null,
      message: payload.message,
      is_read: false,
    }])
    .select("id")
    .single();

  if (error) throw error;
  return data;
}
