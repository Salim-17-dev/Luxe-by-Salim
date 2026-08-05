import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchAdminCustomers } from "../../services/supabase/admin/adminCustomers";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";

export default function AdminCustomers() {
  const { t } = useTranslation(["admin", "common"]);
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 350);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminCustomers({ search: debouncedSearch || undefined, filter: filter === "all" ? undefined : filter, page, per_page: 8 });
      setCustomers(res.data || []);
      setMeta(res.meta);
    } catch (err) {
      setError(err.message || t("common:error"));
      setCustomers([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filter, page, t]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(1); }, [debouncedSearch, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink dark:text-gray-100">{t("customers.title")}</h1>
        <div className="flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("customers.search")}
            className="rounded-xl border border-gray-mid bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-white/20 dark:text-white"
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-mid bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-white/20 dark:text-white">
            <option value="all">{t("customers.all")}</option>
            <option value="with_orders">{t("customers.withOrders")}</option>
            <option value="high_value">{t("customers.highValue")}</option>
          </select>
        </div>
      </div>

      {loading ? (
        <AdminStateCard state="loading" title={t("customers.loading")} description={t("common:loading")} />
      ) : error ? (
        <AdminStateCard state="error" title={t("customers.errorTitle")} description={error} actionLabel={t("common:retry")} onAction={load} />
      ) : customers.length === 0 ? (
        <AdminStateCard state="empty" title={t("common.noResults")} description={t("customers.empty")} onAction={load} actionLabel={t("common:refresh")} />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-gray-light text-ink/60 dark:border-white/10 dark:text-gray-400">
              <tr>
                <th className="p-4 text-start">{t("customers.name")}</th>
                <th className="p-4 text-start">{t("customers.phone")}</th>
                <th className="p-4 text-start">{t("customers.ordersCount")}</th>
                <th className="p-4 text-start">{t("customers.totalSpent")}</th>
                <th className="p-4 text-start">{t("customers.lastOrder")}</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.customer_phone}
                  role="link"
                  tabIndex={0}
                  onClick={() => navigate(`/admin/commandes?customer=${encodeURIComponent(customer.customer_phone)}`)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(`/admin/commandes?customer=${encodeURIComponent(customer.customer_phone)}`) }}
                  className="cursor-pointer border-b border-gray-light last:border-0 hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5"
                >
                  <td className="p-4 text-ink dark:text-gray-100">{customer.customer_name}</td>
                  <td className="p-4 text-ink dark:text-gray-200">{customer.customer_phone}</td>
                  <td className="p-4 text-ink dark:text-gray-200">{customer.orders_count}</td>
                  <td className="p-4 text-ink dark:text-gray-200">{formatCurrency(customer.total_spent)}</td>
                  <td className="p-4 text-ink dark:text-gray-200">{customer.last_order_at ? new Date(customer.last_order_at).toLocaleDateString() : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-gray-light px-4 py-3 text-sm text-muted dark:border-white/10 dark:text-white/40">
              <span>{meta.current_page}/{meta.last_page}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-lg border px-3 py-1 disabled:opacity-50">←</button>
                <button disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className="rounded-lg border px-3 py-1 disabled:opacity-50">→</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
