import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminAuthStore } from "../../features/auth/adminAuthStore";
import { useAdminUI } from "./AdminLayout";

const LINKS = [
  { to: "/admin", label: "dashboard", end: true, icon: <DashIcon /> },
  { to: "/admin/produits", label: "products", icon: <BoxIcon /> },
  { to: "/admin/categories", label: "categories", icon: <TagIcon /> },
  { to: "/admin/commandes", label: "orders", icon: <OrderIcon /> },
  { to: "/admin/promotions", label: "promotions", icon: <PromoIcon /> },
  { to: "/admin/bannieres", label: "banners", icon: <BannerIcon /> },
  { to: "/admin/clients", label: "customers", icon: <UsersIcon /> },
  { to: "/admin/messages", label: "messages", icon: <MsgIcon /> },
  { to: "/admin/parametres", label: "settings", icon: <SettingsIcon /> },
];

const SIDEBAR_BG_LIGHT = "#FFFFFF";
const SIDEBAR_BG_DARK = "#111827";
const BORDER_LIGHT = "1px solid #E5E7EB";
const BORDER_DARK = "1px solid rgba(255,255,255,0.08)";

export default function AdminSidebar() {
  const { t } = useTranslation("admin");
  const navigate = useNavigate();
  const logout = useAdminAuthStore((s) => s.logout);
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen, darkMode, setDarkMode } = useAdminUI();

  async function handleLogout() {
    await logout();
    navigate("/admin/connexion");
  }

  const sidebarProps = { t, collapsed, setCollapsed, mobileOpen, setMobileOpen, darkMode, setDarkMode, handleLogout };
  const bg = darkMode ? SIDEBAR_BG_DARK : SIDEBAR_BG_LIGHT;
  const border = darkMode ? BORDER_DARK : BORDER_LIGHT;

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 transition-all duration-300 ${collapsed ? "w-16" : "w-60"}`}
        style={{ backgroundColor: bg, borderRight: border }}
      >
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 start-0 z-50 w-64 shadow-2xl md:hidden"
              style={{ backgroundColor: bg, borderRight: border }}
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <SidebarContent {...sidebarProps} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ t, collapsed, setCollapsed, mobileOpen, setMobileOpen, darkMode, setDarkMode, handleLogout }) {
  const dividerColor = darkMode ? "rgba(255,255,255,0.08)" : "#E5E7EB";
  const textPrimary = darkMode ? "#F9FAFB" : "#111827";
  const textMuted = darkMode ? "#9CA3AF" : "#6B7280";

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div
        className={`flex items-center gap-3 px-4 py-5 ${collapsed ? "justify-center" : ""}`}
        style={{ borderBottom: `1px solid ${dividerColor}` }}
      >
        {collapsed ? (
          /* Mode réduit : icône carrée du logo */
          <div
            style={darkMode ? {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#FFFFFF",
              borderRadius: 10,
              overflow: "hidden",
              boxShadow: "0 0 0 1px rgba(231,196,92,0.58), 0 0 14px rgba(212,175,55,0.18), 0 7px 16px rgba(0,0,0,0.38)",
            } : {}}
          >
            <img
              src="/logo.png"
              alt="Luxe By SaLim"
               style={{ display: "block", height: 36, width: 36, objectFit: "contain" }}
            />
          </div>
        ) : (
          /* Mode étendu : logo complet */
          <div className="flex min-w-0 items-center gap-3">
          <div
            style={darkMode ? {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#FFFFFF",
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 0 0 1px rgba(231,196,92,0.58), 0 0 16px rgba(212,175,55,0.18), 0 7px 18px rgba(0,0,0,0.38)",
            } : {}}
          >
            <img
              src="/logo.png"
              alt="Luxe By SaLim"
              style={{ display: "block", height: 40, width: "auto", objectFit: "contain", maxWidth: 160 }}
            />
          </div>
          <div className="min-w-0 leading-none">
              <p className="font-display text-[15px] font-semibold tracking-[0.08em]">
                <span style={{ color: darkMode ? "#E8C45A" : "#D6AD32" }}>Luxe</span>{" "}
                <span style={{ color: darkMode ? "#4FB8B1" : "#0B6263" }}>by SaLim</span>
              </p>
              <p
                className="mt-1.5 text-[9px] font-semibold tracking-[0.22em]"
                 style={{ color: darkMode ? "#F0D67A" : "#D6AD32" }}
              >
                ADMIN DASHBOARD
              </p>
          </div>
          </div>
        )}
      </div>


      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={() => setMobileOpen(false)}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${collapsed ? "justify-center" : ""}`}
            style={({ isActive }) =>
              isActive
                ? {
                    backgroundColor: "rgba(212,175,55,0.12)",
                    border: "1px solid rgba(212,175,55,0.35)",
                    color: "#111827",
                  }
                : {
                    color: textMuted,
                    border: "1px solid transparent",
                  }
            }
            title={collapsed ? t(`nav.${link.label}`) : undefined}
          >
            {({ isActive }) => (
              <>
                <span
                  className="shrink-0 transition-colors"
                  style={{ color: isActive ? "#D4AF37" : textMuted }}
                >
                  {link.icon}
                </span>
                {!collapsed && (
                  <span style={{ color: isActive ? textPrimary : textMuted }}>
                    {t(`nav.${link.label}`)}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-2 py-3 space-y-0.5" style={{ borderTop: `1px solid ${dividerColor}` }}>
        {/* Dark mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${collapsed ? "justify-center" : ""}`}
          style={{ color: textMuted, border: "1px solid transparent" }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(212,175,55,0.08)"; e.currentTarget.style.color = "#D4AF37"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = textMuted; }}
          title={darkMode ? t("nav.lightMode") : t("nav.darkMode")}
        >
          <span className="shrink-0" style={{ color: "#D4AF37" }}>
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </span>
          {!collapsed && <span>{darkMode ? t("nav.lightMode") : t("nav.darkMode")}</span>}
        </button>

        {/* View site */}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${collapsed ? "justify-center" : ""}`}
          style={{ color: textMuted, border: "1px solid transparent" }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(212,175,55,0.08)"; e.currentTarget.style.color = "#D4AF37"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = textMuted; }}
          title={collapsed ? t("nav.viewSite") : undefined}
        >
          <span className="shrink-0"><ExternalIcon /></span>
          {!collapsed && <span>{t("nav.viewSite")}</span>}
        </a>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${collapsed ? "justify-center" : ""}`}
          style={{ color: "#EF4444", border: "1px solid transparent" }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(239,68,68,0.08)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
          title={collapsed ? t("nav.logout") : undefined}
        >
          <span className="shrink-0"><LogoutIcon /></span>
          {!collapsed && <span>{t("nav.logout")}</span>}
        </button>
      </div>
    </div>
  );
}

// Icons
function DashIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function BoxIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>; }
function TagIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>; }
function OrderIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>; }
function PromoIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>; }
function BannerIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>; }
function UsersIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function MsgIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>; }
function SettingsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>; }
function SunIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>; }
function MoonIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>; }
function ExternalIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>; }
function LogoutIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
