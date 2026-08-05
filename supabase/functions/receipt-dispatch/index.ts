import { createClient } from "https://esm.sh/@supabase/supabase-js@2.30.0";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" };
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const resendApiKey = Deno.env.get("RESEND_API_KEY");
const sender = Deno.env.get("RECEIPTS_FROM_EMAIL") || "Luxe by SaLim <receipts@example.com>";
const db = createClient(supabaseUrl, serviceRoleKey);

const escapePdf = (value: unknown) => String(value ?? "").replace(/([\\()])/g, "\\$1").replace(/[\r\n]+/g, " ");
const money = (value: unknown) => `${Number(value || 0).toFixed(2)} DH`;

function pdf(order: any, receipt: any) {
  const lines = [
    "LUXE BY SALIM", "RECU DE PAIEMENT", `Numero du recu : ${receipt.receipt_number}`,
    `Numero de commande : #${order.order_number}`, `Date : ${new Date().toLocaleDateString("fr-FR")}`,
    "", `Client : ${order.customer_name}`, `Adresse : ${order.customer_address || "-"}, ${order.customer_city || ""}`,
    `Telephone : ${order.customer_phone || "-"}`, `Email : ${order.customer_email || "-"}`, "",
    "Produits (quantite x prix unitaire = total)",
    ...(order.order_items || []).map((item: any) => `${item.product_name} (${item.quantity} x ${money(item.unit_price)} = ${money(item.total_price)})`),
    "", `Sous-total : ${money(order.subtotal)}`, `Frais de livraison : ${money(order.shipping ?? order.shipping_fee)}`,
    `Total paye : ${money(order.total)}`, `Methode de paiement : ${order.payment_method === "cod" ? "Paiement a la livraison" : "Paiement en ligne"}`,
    "Statut : Paiement confirme",
  ];
  const content = ["BT", "/F1 11 Tf", "50 790 Td", "14 TL", ...lines.map((line) => `(${escapePdf(line)}) Tj T*`), "ET"].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let output = "%PDF-1.4\n"; const offsets = [0];
  objects.forEach((object, i) => { offsets.push(output.length); output += `${i + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = output.length; output += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => { output += `${String(offset).padStart(10, "0")} 00000 n \n`; });
  output += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(output);
}

async function event(receiptId: string, orderId: string, level: "info" | "error", name: string, details = {}) {
  await db.from("order_receipt_events").insert({ receipt_id: receiptId, order_id: orderId, level, event: name, details });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { orderId } = await request.json();
    if (!orderId) return Response.json({ error: "orderId is required" }, { status: 400, headers: corsHeaders });
    const { data: order, error: orderError } = await db.from("orders").select("*, order_items(*)").eq("id", orderId).single();
    if (orderError) throw orderError;
    const paid = ["confirmed", "confirmee", "paid"].includes(String(order.payment_status || "").toLowerCase());
    const eligible = (order.payment_method === "online" && paid) || (order.payment_method === "cod" && order.status === "livree" && paid);
    if (!eligible) return Response.json({ skipped: "not eligible" }, { headers: corsHeaders });
    const { data: receipt, error: receiptError } = await db.from("order_receipts").select("*").eq("order_id", orderId).single();
    if (receiptError) throw receiptError;
    if (receipt.status === "sent") return Response.json({ skipped: "already sent" }, { headers: corsHeaders });
    if (!order.customer_email) {
      await db.from("order_receipts").update({ status: "failed", last_error: "Missing customer email", updated_at: new Date().toISOString() }).eq("id", receipt.id);
      await event(receipt.id, orderId, "error", "missing_customer_email");
      return Response.json({ skipped: "missing email" }, { headers: corsHeaders });
    }
    if (!resendApiKey) throw new Error("RESEND_API_KEY is not configured");
    const bytes = pdf(order, receipt); const path = `${order.id}/${receipt.receipt_number}.pdf`;
    const { error: uploadError } = await db.storage.from("receipts").upload(path, bytes, { contentType: "application/pdf", upsert: true });
    if (uploadError) throw uploadError;
    await db.from("order_receipts").update({ status: "processing", storage_path: path, updated_at: new Date().toISOString() }).eq("id", receipt.id);
    const cod = order.payment_method === "cod";
    const text = cod ? `Bonjour ${order.customer_name},\n\nVotre paiement a ete confirme.\n\nVous trouverez votre recu en piece jointe.\n\nMerci pour votre confiance.\n\nL'equipe Luxe by SaLim` : `Bonjour ${order.customer_name},\n\nMerci pour votre commande.\n\nVotre paiement a ete confirme avec succes.\n\nVous trouverez votre recu en piece jointe (PDF).\n\nNumero de commande : #${order.order_number}\n\nMerci pour votre confiance.\n\nL'equipe Luxe by SaLim`;
    const emailResponse = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json", "Idempotency-Key": `luxe-receipt-${receipt.id}` }, body: JSON.stringify({ from: sender, to: [order.customer_email], subject: "Votre reçu - Luxe by SaLim", text, attachments: [{ filename: `${receipt.receipt_number}.pdf`, content: btoa(String.fromCharCode(...bytes)) }] }) });
    if (!emailResponse.ok) throw new Error(`Email delivery failed: ${await emailResponse.text()}`);
    const email = await emailResponse.json();
    await db.from("order_receipts").update({ status: "sent", email_message_id: email.id || null, sent_at: new Date().toISOString(), last_error: null, updated_at: new Date().toISOString() }).eq("id", receipt.id);
    await event(receipt.id, orderId, "info", "email_sent", { email_message_id: email.id || null });
    return Response.json({ sent: true }, { headers: corsHeaders });
  } catch (error) {
    console.error("receipt-dispatch failed", error);
    return Response.json({ error: "Receipt processing failed" }, { status: 500, headers: corsHeaders });
  }
});
