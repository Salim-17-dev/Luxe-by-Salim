import i18n from "../i18n";
import { WHATSAPP_NUMBER } from "../lib/constants";
import { formatCurrency } from "../lib/formatCurrency";

function resolveText(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value.fr || value.ar || Object.values(value)[0] || "";
  return String(value);
}

function buildLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildProductInquiryLink(product) {
  const lang = i18n.language?.startsWith("ar") ? "ar" : "fr";
  const url = window.location.href;
  const price = formatCurrency(product.price);

  // New flat schema: name_fr / name_ar
  const productName = lang === "ar"
    ? (product.name_ar || product.name_fr || resolveText(product.name))
    : (product.name_fr || product.name_ar || resolveText(product.name));
  const message =
    lang === "ar"
      ? `مرحبًا، أنا مهتمة بهذا المنتج: ${productName} (${price}).\nرابط المنتج: ${url}\nهل يمكنكم إعطائي مزيدًا من المعلومات؟`
      : `Bonjour, je suis intéressé(e) par ce produit : ${productName} (${price}).\nLien : ${url}\nPouvez-vous me donner plus d'informations ?`;

  return buildLink(message);
}

export function buildOrderConfirmationLink(order) {
  const lang = i18n.language?.startsWith("ar") ? "ar" : "fr";

  const itemsLines = (order.items || [])
    .map((item) =>
      lang === "ar"
        ? `- ${item.quantity} × ${item.product_name} — ${formatCurrency(item.line_total)}`
        : `- ${item.quantity} x ${item.product_name} — ${formatCurrency(item.line_total)}`
    )
    .join("\n");

  const discountLine =
    order.discount_amount > 0
      ? lang === "ar"
        ? `\nالخصم : -${formatCurrency(order.discount_amount)}`
        : `\nRemise : -${formatCurrency(order.discount_amount)}`
      : "";

  const message =
    lang === "ar"
      ? [
          "مرحبًا، لقد قمت للتو بطلب على Luxe by SaLim.",
          `رقم الطلب: ${order.order_number}`,
          `الاسم: ${order.customer_name}`,
          `الهاتف: ${order.customer_phone}`,
          `المدينة: ${order.customer_city}`,
          `العنوان: ${order.customer_address}`,
          "المنتجات:",
          itemsLines,
          `المجموع الفرعي: ${formatCurrency(order.subtotal)}`,
          `التوصيل: ${formatCurrency(order.shipping_fee)}${discountLine}`,
          `المجموع الكلي: ${formatCurrency(order.total)}`,
          "يرجى تأكيد طلبي. شكرًا لكم.",
          ].join("\n")
      : [
          "Bonjour, je viens de passer une commande sur Luxe by SaLim.",
          `N° de commande : ${order.order_number}`,
          `Nom : ${order.customer_name}`,
          `Téléphone : ${order.customer_phone}`,
          `Ville : ${order.customer_city}`,
          `Adresse : ${order.customer_address}`,
          "Articles :",
          itemsLines,
          `Sous-total : ${formatCurrency(order.subtotal)}`,
          `Livraison : ${formatCurrency(order.shipping_fee)}${discountLine}`,
          `Total : ${formatCurrency(order.total)}`,
          "Merci de confirmer ma commande.",
        ].join("\n");

  return buildLink(message);
}
