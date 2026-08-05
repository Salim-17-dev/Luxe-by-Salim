import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Spinner from "../../components/ui/Spinner";
import OrderStatusSelect from "../../components/admin/OrderStatusSelect";
import OrderStatusBadge from "../../components/admin/OrderStatusBadge";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchAdminOrder, updateOrderStatus } from "../../services/supabase/admin/adminOrders";
import { dispatchReceipt, getAdminReceiptUrl } from "../../services/supabase/receipts";

const METHOD_BADGE = {
  website: "bg-violet/10 text-violet",
  whatsapp: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  cod: "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  online: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
};

export default function AdminOrderDetail() {
  const { t } = useTranslation("admin");
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    fetchAdminOrder(id).then(setOrder).catch(() => setOrder(null));
    getAdminReceiptUrl(id).then(setReceipt).catch(() => setReceipt(null));
  }, [id]);

  async function handleStatusChange(status, paymentStatus = order.payment_status) {
    try {
      const updated = await updateOrderStatus(id, status, paymentStatus);
      setOrder(updated);
      void dispatchReceipt(id);
      getAdminReceiptUrl(id).then(setReceipt).catch(() => setReceipt(null));
    } catch (error) {
      console.error("Failed to update order status:", error);
    }
  }

  if (!order) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back + header */}
      <div>
        <Link to="/admin/commandes" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-[#D4AF37] dark:text-white/50 dark:hover:text-[#D4AF37]">
          ← {t("orders.title")}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink dark:text-white">{order.order_number}</h1>
            <p className="mt-0.5 text-sm text-muted dark:text-white/50">
              {new Date(order.created_at).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <OrderStatusSelect value={order.status} onChange={handleStatusChange} />
        </div>
      </div>

      {/* Method badges */}
      <div className="flex flex-wrap gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${METHOD_BADGE[order.order_method] || "bg-gray-100 text-ink dark:bg-gray-700 dark:text-gray-200"}`}>
          {t(`orders.orderMethodValues.${order.order_method}`)}
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${METHOD_BADGE[order.payment_method] || "bg-gray-100 text-ink dark:bg-gray-700 dark:text-gray-200"}`}>
          {t(`orders.paymentValues.${order.payment_method}`)}
        </span>
        <OrderStatusBadge status={order.status} />
        <select value={order.payment_status || "pending"} onChange={(e) => handleStatusChange(order.status, e.target.value)} className="rounded-xl border border-gray-mid bg-white px-3 py-1 text-xs text-ink focus:border-[#D4AF37] focus:outline-none dark:bg-gray-800 dark:border-white/20 dark:text-gray-100">
          <option value="pending">Paiement en attente</option>
          <option value="confirmed">Paiement confirmé</option>
        </select>
        {receipt?.url && <a href={receipt.url} target="_blank" rel="noreferrer" className="rounded-xl border border-gray-mid bg-white px-3 py-1 text-xs font-semibold text-ink hover:border-[#D4AF37] dark:bg-gray-800 dark:border-white/20 dark:text-white">Voir le reçu PDF</a>}
      </div>

      {/* Customer info */}
      <div className="grid gap-4 rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10 sm:grid-cols-2">
        <Info label={t("orders.customer")} value={order.customer_name} />
        <Info label="Email" value={order.customer_email || "-"} />
        <Info label={t("orders.phone")} value={order.customer_phone} />
        <Info label={t("orders.city")} value={order.customer_city} />
        <Info label={t("orders.address")} value={order.customer_address} />
        {order.notes && <Info label={t("orders.notes")} value={order.notes} className="sm:col-span-2" />}
      </div>

      {/* Items + totals */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-mid/30 dark:border-white/10">
                <th className="px-5 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("orders.product")}</th>
                <th className="px-5 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("orders.quantity")}</th>
                <th className="px-5 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("orders.total")}</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-mid/20 last:border-0 dark:border-white/10">
                  <td className="px-5 py-3 font-medium text-ink dark:text-white">{item.product_name}</td>
                  <td className="px-5 py-3 text-muted dark:text-white/50">{item.quantity}</td>
                  <td className="px-5 py-3 font-semibold text-ink dark:text-white">{formatCurrency(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-mid/30 px-5 py-4 dark:border-white/10">
          <div className="ms-auto max-w-xs space-y-2 text-sm">
            <Row label={t("orders.subtotal")} value={formatCurrency(order.subtotal)} />
            <Row label={t("orders.shipping")} value={formatCurrency(order.shipping_fee)} />
            {order.discount_amount > 0 && <Row label={t("orders.discount")} value={`-${formatCurrency(order.discount_amount)}`} />}
            <div className="flex justify-between border-t border-gray-mid/30 pt-2 font-bold text-ink dark:border-white/10 dark:text-white">
              <span>{t("orders.total")}</span>
              <span className="text-[#D4AF37]">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value, className = "" }) {
  return (
    <div className={className}>
      <p className="text-xs font-medium text-muted dark:text-white/40">{label}</p>
      <p className="mt-0.5 text-sm text-ink dark:text-white">{value}</p>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-ink/70 dark:text-white/60">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
