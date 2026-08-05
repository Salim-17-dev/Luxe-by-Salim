import { useEffect, useState, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import OrderStatusBadge from "../../components/admin/OrderStatusBadge";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchAdminOrders } from "../../services/supabase/admin/adminOrders";
import { ORDER_STATUSES } from "../../lib/constants";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";

const METHOD_BADGE = {
  website: "bg-[#D4AF37]/10 text-[#8a6e1a] dark:bg-[#D4AF37]/20 dark:text-[#D4AF37]",
  whatsapp: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  cod: "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  online: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
};

export default function AdminOrders() {
  const { t } = useTranslation(["admin", "common"]);
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 350);
  const location = useLocation();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams(location.search);
      const customerPhone = queryParams.get("customer") || undefined;
      const res = await fetchAdminOrders({
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
        customer: customerPhone,
        page,
        per_page: 15,
      });
      setOrders(res.data || []);
      setMeta(res.meta);
    } catch (err) {
      setError(err.message || t("common:error"));
      setOrders([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch, page, t, location.search]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(1); }, [statusFilter, debouncedSearch, location.search]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold text-ink dark:text-white">{t("orders.title")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/commandes/nouvelle"
            className="rounded-xl px-4 py-2 text-sm font-medium text-black shadow-sm transition-transform hover:scale-[1.02] hover:opacity-90"
            style={{ backgroundColor: "#D4AF37" }}
          >
            + {t("orders.new")}
          </Link>
          {/* Search */}
          <div className="relative">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted pointer-events-none">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("orders.search")}
              className="rounded-xl border border-gray-mid bg-white py-2 ps-9 pe-4 text-sm focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 dark:bg-gray-900 dark:border-white/20 dark:text-white dark:placeholder:text-white/40"
            />
          </div>
          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-mid bg-white px-3 py-2 text-sm focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 dark:bg-gray-900 dark:border-white/20 dark:text-white"
          >
            <option value="">{t("orders.allStatuses")}</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{t(`orders.statusValues.${s}`)}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <AdminStateCard state="loading" title={t("orders.loading")} description={t("common:loading")} />
      ) : error ? (
        <AdminStateCard state="error" title={t("orders.errorTitle")} description={error} actionLabel={t("common:retry")} onAction={load} />
      ) : orders.length === 0 ? (
        <AdminStateCard state="empty" title={t("common.noResults")} description={t("orders.empty")} onAction={load} actionLabel={t("common:refresh")} />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-mid/30 dark:border-white/10">
                  {[t("orders.orderNumber"), t("orders.customer"), t("orders.phone"), t("orders.total"), t("orders.orderMethod"), t("orders.paymentMethod"), t("orders.status"), t("orders.date")].map((h) => (
                    <th key={h} className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-mid/20 last:border-0 transition-colors hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <Link to={`/admin/commandes/${order.id}`} className="font-semibold text-[#D4AF37] hover:underline">
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-ink dark:text-white">{order.customer_name}</td>
                    <td className="px-4 py-3 text-muted dark:text-white/50">{order.customer_phone}</td>
                    <td className="px-4 py-3 font-semibold text-ink dark:text-white">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${METHOD_BADGE[order.order_method] || "bg-gray-100 text-ink dark:bg-gray-700 dark:text-gray-200"}`}>
                        {t(`orders.orderMethodValues.${order.order_method}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${METHOD_BADGE[order.payment_method] || "bg-gray-100 text-ink dark:bg-gray-700 dark:text-gray-200"}`}>
                        {t(`orders.paymentValues.${order.payment_method}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 text-muted dark:text-white/50 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-gray-mid/30 px-4 py-3 dark:border-white/10">
            <p className="text-xs text-muted dark:text-white/40">
              {meta.from}–{meta.to} / {meta.total}
            </p>
            <div className="flex gap-1">
              <PagBtn disabled={page <= 1} onClick={() => setPage(page - 1)}>←</PagBtn>
              {Array.from({ length: Math.min(meta.last_page, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <PagBtn key={p} active={p === page} onClick={() => setPage(p)}>{p}</PagBtn>
                );
              })}
              <PagBtn disabled={page >= meta.last_page} onClick={() => setPage(page + 1)}>→</PagBtn>
            </div>
          </div>
          )}
        </div>
      )}
    </div>
  );
}

function PagBtn({ children, onClick, disabled, active }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-colors disabled:opacity-40 ${
        active ? "bg-[#D4AF37] text-black shadow-sm" : "border border-gray-mid text-ink hover:border-[#D4AF37] hover:text-[#8a6e1a] dark:border-white/20 dark:text-white"
      }`}
    >
      {children}
    </button>
  );
}
