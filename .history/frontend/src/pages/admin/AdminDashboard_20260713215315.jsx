import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import StatCard from "../../components/admin/StatCard";
import OrderStatusBadge from "../../components/admin/OrderStatusBadge";
import AdminStateCard from "../../components/admin/AdminStateCard";
import { formatCurrency } from "../../lib/formatCurrency";
import { fetchDashboardStats } from "../../services/supabase/admin/adminDashboard";
import { fetchAdminOrders } from "../../services/supabase/admin/adminOrders";

const QUICK_ACTIONS = [
  { to: "/admin/produits/nouveau", label: "quickActions.addProduct", icon: <PlusBoxIcon /> },
  { to: "/admin/categories", label: "quickActions.addCategory", icon: <PlusTagIcon /> },
  { to: "/admin/promotions", label: "quickActions.createPromo", icon: <PromoIcon /> },
  { to: "/admin/bannieres", label: "quickActions.manageBanners", icon: <BannerIcon /> },
  { to: "/admin/parametres", label: "quickActions.settings", icon: <SettingsIcon /> },
];

export default function AdminDashboard() {
  const { t } = useTranslation("admin");
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, ordersData] = await Promise.all([
        fetchDashboardStats(),
        fetchAdminOrders({ per_page: 8 }),
      ]);
      setStats(statsData);
      setRecentOrders(ordersData.data || []);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
      setStats(null);
      setRecentOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <AdminStateCard state="loading" title={t("dashboard.loading")} description={t("common.loading")} />;
  }

  if (error || !stats) {
    return <AdminStateCard state="error" title={t("dashboard.errorTitle")} description={error || t("dashboard.errorMessage")} actionLabel={t("common.retry")} onAction={loadDashboard} />;
  }

  const totalOrders = stats.total_orders || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-white">{t("dashboard.title")}</h1>
          <p className="mt-0.5 text-sm text-muted dark:text-white/50">{new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <Link to="/admin/commandes" className="hidden rounded-xl border border-gray-mid px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-[#D4AF37] hover:text-[#8a6e1a] dark:border-white/20 dark:text-white sm:block">
          {t("dashboard.viewAllOrders")} →
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {QUICK_ACTIONS.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="flex flex-col items-center gap-2 rounded-2xl border border-gray-mid/50 bg-white p-4 text-center text-sm font-medium text-ink transition-all hover:border-[#D4AF37] hover:shadow-[0_4px_16px_rgba(212,175,55,0.15)] hover:text-[#8a6e1a] dark:bg-gray-900 dark:border-white/10 dark:text-white dark:hover:border-[#D4AF37]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/10 text-[#8a6e1a]">{action.icon}</span>
            <span className="text-xs leading-tight">{t(action.label)}</span>
          </Link>
        ))}
      </div>

      {/* Main KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard label={t("dashboard.totalOrders")} value={stats.total_orders} icon={<OrderIcon />} color="gold" />
        <StatCard label={t("dashboard.revenue")} value={formatCurrency(stats.revenue)} icon={<RevenueIcon />} color="green" />
        <StatCard label={t("dashboard.productsCount")} value={stats.products_count} icon={<BoxIcon />} color="blue" />
        <StatCard label={t("dashboard.categoriesCount")} value={stats.categories_count} icon={<CategoryIcon />} color="purple" />
        <StatCard label={t("dashboard.customersCount")} value={stats.customers_count} icon={<PeopleIcon />} color="orange" />
        <StatCard label={t("dashboard.pendingOrders")} value={stats.pending_orders} icon={<PendingIcon />} color="gold" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard label={t("dashboard.lowStock")} value={stats.low_stock_count} icon={<AlertIcon />} color="orange" />
        <StatCard label={t("dashboard.outOfStock")} value={stats.out_of_stock_count} icon={<OutOfStockIcon />} color="red" />
        <StatCard label={t("dashboard.contactMessages")} value={stats.contact_messages_count} icon={<MessageIcon />} color="blue" />
        <StatCard label={t("dashboard.promoCodes")} value={stats.promo_codes_count} icon={<PromoIcon />} color="green" />
        <StatCard label={t("dashboard.activePromos")} value={stats.active_promo_count} icon={<PromoIcon />} color="gold" />
        <StatCard label={t("dashboard.websiteOrders")} value={stats.order_methods.website} icon={<WebIcon />} color="gold" />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Order Methods */}
        <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <h2 className="mb-4 font-semibold text-ink dark:text-white">{t("dashboard.orderMethods")}</h2>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <MiniStat label={t("dashboard.websiteOrders")} value={stats.order_methods.website} pct={stats.order_methods.website_pct} color="gold" />
            <MiniStat label={t("dashboard.whatsappOrders")} value={stats.order_methods.whatsapp} pct={stats.order_methods.whatsapp_pct} color="green" />
          </div>
          <SplitBar leftPct={stats.order_methods.website_pct} leftLabel={t("dashboard.websiteOrders")} rightLabel={t("dashboard.whatsappOrders")} />
        </div>

        {/* Payment Methods */}
        <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <h2 className="mb-4 font-semibold text-ink dark:text-white">{t("dashboard.paymentMethods")}</h2>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <MiniStat label={t("dashboard.codOrders")} value={stats.payment_methods.cod} pct={stats.payment_methods.cod_pct} color="gold" />
            <MiniStat label={t("dashboard.onlineOrders")} value={stats.payment_methods.online} pct={stats.payment_methods.online_pct} color="blue" />
          </div>
          <SplitBar leftPct={stats.payment_methods.cod_pct} leftLabel={t("dashboard.codOrders")} rightLabel={t("dashboard.onlineOrders")} />
        </div>
      </div>

      {/* Best sellers + Recent orders */}
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Best sellers */}
        <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <h2 className="mb-4 font-semibold text-ink dark:text-white">{t("dashboard.bestSellers")}</h2>
          <ul className="space-y-3">
            {stats.best_sellers.map((item, i) => (
              <motion.li
                key={item.product_id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/10 text-xs font-bold text-[#8a6e1a]">
                  {i + 1}
                </span>
                <span className="flex-1 truncate text-sm text-ink dark:text-white">{item.product_name}</span>
                <span className="shrink-0 rounded-full bg-[#D4AF37]/10 px-2.5 py-0.5 text-xs font-semibold text-[#8a6e1a]">
                  {item.total_sold}
                </span>
              </motion.li>
            ))}
            {stats.best_sellers.length === 0 && (
              <li className="py-4 text-center text-sm text-muted">—</li>
            )}
          </ul>
        </div>

        {/* Recent orders */}
        <div className="rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-gray-900 dark:border dark:border-white/10">
          <div className="flex items-center justify-between border-b border-gray-mid/30 px-5 py-4 dark:border-white/10">
            <h2 className="font-semibold text-ink dark:text-white">{t("dashboard.recentOrders")}</h2>
            <Link to="/admin/commandes" className="text-xs font-medium text-[#D4AF37] hover:underline">{t("dashboard.viewAll")}</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-mid/20 dark:border-white/10">
                  <th className="px-5 py-3 text-start text-xs font-medium text-muted dark:text-white/40">{t("orders.orderNumber")}</th>
                  <th className="px-5 py-3 text-start text-xs font-medium text-muted dark:text-white/40">{t("orders.customer")}</th>
                  <th className="px-5 py-3 text-start text-xs font-medium text-muted dark:text-white/40">{t("orders.total")}</th>
                  <th className="px-5 py-3 text-start text-xs font-medium text-muted dark:text-white/40">{t("orders.status")}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-mid/20 last:border-0 hover:bg-gray-light/50 dark:border-white/10 dark:hover:bg-white/5">
                    <td className="px-5 py-3">
                      <Link to={`/admin/commandes/${order.id}`} className="font-medium text-[#D4AF37] hover:underline">
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink/80 dark:text-white/70">{order.customer_name}</td>
                    <td className="px-5 py-3 font-medium text-ink dark:text-white">{formatCurrency(order.total)}</td>
                    <td className="px-5 py-3"><OrderStatusBadge status={order.status} /></td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-muted">—</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, pct, color }) {
  const colors = {
    gold: "bg-[#D4AF37]/10 text-[#8a6e1a] dark:bg-[#D4AF37]/20 dark:text-[#D4AF37]",
    green: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  };
  return (
    <div className={`rounded-xl p-3 ${colors[color]}`}>
      <p className="text-xs font-medium opacity-80">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="text-xs opacity-70">{pct}%</p>
    </div>
  );
}

function SplitBar({ leftPct, leftLabel, rightLabel }) {
  return (
    <div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-light dark:bg-white/10">
        <motion.div
          className="h-full rounded-full bg-[#D4AF37]"
          initial={{ width: 0 }}
          animate={{ width: `${leftPct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted dark:text-white/40">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}

// Icons
function OrderIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>; }
function RevenueIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>; }
function BoxIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>; }
function AlertIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>; }
function WebIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>; }
function CategoryIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M4 7h6"/><path d="M4 12h10"/><path d="M4 17h14"/></svg>; }
function PeopleIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="3"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function PendingIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>; }
function OutOfStockIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M3 3h18v18H3z"/><path d="m8 8 8 8"/><path d="m16 8-8 8"/></svg>; }
function MessageIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M4 4h16v12H8l-4 4z"/></svg>; }
function PlusBoxIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>; }
function PlusTagIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/><line x1="14" y1="5" x2="14" y2="9"/><line x1="12" y1="7" x2="16" y2="7"/></svg>; }
function PromoIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>; }
function BannerIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>; }
function SettingsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>; }
