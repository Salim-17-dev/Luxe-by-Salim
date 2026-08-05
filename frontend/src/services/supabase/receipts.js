import { supabase } from "../../lib/supabaseClient";

// This call is deliberately best-effort: receipt delivery must never block an order update.
export async function dispatchReceipt(orderId) {
  try {
    const { error } = await supabase.functions.invoke("receipt-dispatch", { body: { orderId } });
    if (error) console.error("[receipts] dispatch failed", error);
  } catch (error) {
    console.error("[receipts] dispatch failed", error);
  }
}

export async function getAdminReceiptUrl(orderId) {
  const { data: receipt, error } = await supabase
    .from("order_receipts")
    .select("receipt_number, storage_path, status")
    .eq("order_id", orderId)
    .maybeSingle();
  if (error || !receipt?.storage_path) return receipt || null;

  const { data: signed, error: signedError } = await supabase.storage
    .from("receipts")
    .createSignedUrl(receipt.storage_path, 60 * 10);
  if (signedError) throw signedError;
  return { ...receipt, url: signed.signedUrl };
}
