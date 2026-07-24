import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchAdminProducts, deleteProduct } from "../../services/supabase/admin/adminProducts";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useToastStore } from "../../components/ui/Toast";
import { getProductName } from "../../lib/localizationHelpers";

export default function AdminProducts() {
  const { t, i18n } = useTranslation(["admin", "common"]);
  const [products, setProducts] = useState(null);
  const [view, setView] = useState("table");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const showToast = useToastStore((s) => s.showToast);
  const debouncedSearch = useDebouncedValue(search, 300);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminProducts({ search: debouncedSearch });
      setProducts(res.data || []);
    } catch (err) {
      setError(err.message || t("common.error"));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, t]);

  useEffect(() => { void load(); }, [load]);

  async function handleDelete(id) {
    setPendingDeleteId(id);
    setConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    setDeleting(true);
    try {
      await deleteProduct(pendingDeleteId);
      showToast(t("products.deleted"));
      await load();
    } catch (err) {
      showToast(err.message || t("products.deleteFailed"));
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setPendingDeleteId(null);
    }
  }

  const filtered = Array.isArray(products)
    ? products.filter((p) => {
        if (!debouncedSearch) return true;
        const term = debouncedSearch.toLowerCase();
        return getProductName(p, i18n.language).toLowerCase().includes(term) || (p.sku || "").toLowerCase().includes(term);
      })
    : [];

  if (loading) return <AdminStateCard state="loading" title={t("common.loading")} description={t("products.loading")} />;
  if (error) return <AdminStateCard state="error" title={t("common.error")} description={error} actionLabel={t("common.retry")} onAction={load} />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold text-ink dark:text-white">{t("products.title")}</h1>
        <Button as={Link} to="/admin/produits/nouveau">{t("products.new")}</Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted pointer-events-none">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("products.search")}
            className="w-full rounded-xl border border-gray-mid bg-white py-2 ps-9 pe-4 text-sm focus:border-violet focus:outline-none dark:bg-gray-900 dark:border-white/20 dark:text-white dark:placeholder:text-white/40"
          />
        </div>
        <div className="flex rounded-xl border border-gray-mid overflow-hidden dark:border-white/20">
          <button
            onClick={() => setView("table")}
            className={`px-3 py-2 text-sm transition-colors ${view === "table" ? "gradient-violet text-white" : "bg-white text-muted hover:text-ink dark:bg-gray-900 dark:text-white/50"}`}
            title="Table view"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
              <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
          </button>
          <button
            onClick={() => setView("grid")}
            className={`px-3 py-2 text-sm transition-colors ${view === "grid" ? "gradient-violet text-white" : "bg-white text-muted hover:text-ink dark:bg-gray-900 dark:text-white/50"}`}
            title="Grid view"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
        </div>
        <span className="text-sm text-muted dark:text-white/40">{filtered.length} {t("products.items")}</span>
      </div>

      {filtered.length === 0 ? (
        <AdminStateCard state="empty" title={t("common.noResults")} description={t("products.empty")} onAction={load} actionLabel={t("common.refresh")} />
      ) : null}

      {/* Grid view */}
      {view === "grid" && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((product) => (
            <div key={product.id} className="group overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_8px_24px_rgba(124, 58, 237,0.15)] dark:bg-gray-900 dark:border dark:border-white/10">
              <div className="relative aspect-square overflow-hidden bg-gray-light dark:bg-white/5">
                {product.primary_image ? (
                  <img src={product.primary_image} alt={getProductName(product, i18n.language)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-10 w-10 opacity-30"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <Link to={`/admin/produits/${product.id}/modifier`} className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink hover:bg-[#D4AF37] hover:text-white transition-colors">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </Link>
                  <button onClick={() => handleDelete(product.id)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 hover:bg-red-500 hover:text-white transition-colors">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                  </button>
                </div>
                {!product.is_active && (
                  <span className="absolute top-2 start-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] text-white">Inactif</span>
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-medium text-ink dark:text-white">{getProductName(product, i18n.language)}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#D4AF37]">{formatCurrency(product.price)}</span>
                  <span className={`text-xs ${product.stock_quantity <= 0 ? "text-red-500" : product.stock_quantity <= 5 ? "text-orange-500" : "text-muted dark:text-white/40"}`}>
                    {product.stock_quantity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table view */}
      {view === "table" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-mid/30 dark:border-white/10">
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("products.nameFr")}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("products.price")}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("products.stock")}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("products.active")}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/40">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id} className="border-b border-gray-mid/20 last:border-0 transition-colors hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.primary_image ? (
                          <img src={product.primary_image} alt="" className="h-10 w-10 rounded-xl object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded-xl bg-gray-light dark:bg-white/10" />
                        )}
                        <span className="font-medium text-ink dark:text-white">{getProductName(product, i18n.language)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#D4AF37]">{formatCurrency(product.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`font-medium ${product.stock_quantity <= 0 ? "text-red-500" : product.stock_quantity <= 5 ? "text-orange-500" : "text-ink dark:text-white"}`}>
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.is_active ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-muted dark:bg-white/10 dark:text-white/40"}`}>
                        {product.is_active ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link to={`/admin/produits/${product.id}/modifier`} className="text-sm font-medium text-[#D4AF37] hover:underline">
                          {t("common:actions.edit")}
                        </Link>
                        <button onClick={() => handleDelete(product.id)} className="text-sm font-medium text-red-500 hover:underline">
                          {t("common:actions.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-muted">{t("common.noResults")}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-ink dark:text-white">{t("products.deleteConfirmTitle")}</h3>
          <p className="text-sm text-muted">{t("products.deleteConfirm")}</p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>{t("common.cancel")}</Button>
            <Button variant="danger" isLoading={deleting} onClick={confirmDelete}>{t("common.delete")}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
