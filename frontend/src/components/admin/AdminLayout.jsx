import { createContext, useContext, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import ToastContainer from "../ui/Toast";

const AdminUIContext = createContext({});
export function useAdminUI() { return useContext(AdminUIContext); }

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem("bellacheck_admin_dark") === "true"; } catch { return false; }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try { localStorage.setItem("bellacheck_admin_dark", String(darkMode)); } catch {}
  }, [darkMode]);

  return (
    <AdminUIContext.Provider value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen, darkMode, setDarkMode }}>
      <div className="flex h-screen overflow-hidden text-ink dark:text-white" style={{ backgroundColor: darkMode ? "#0f0f0f" : "#F8F8F8" }}>
        <AdminSidebar />

        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top bar */}
          <header className="flex h-14 shrink-0 items-center justify-between bg-white dark:bg-gray-900 px-4 md:px-6" style={{ borderBottom: "1px solid #E5E7EB" }}>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F8F8F8] hover:text-[#111827] dark:text-white/60 dark:hover:bg-white/10 md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>

            {/* Desktop collapse toggle */}
            <button
              className="hidden h-9 w-9 items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F8F8F8] hover:text-[#111827] dark:text-white/60 dark:hover:bg-white/10 md:flex"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/>
              </svg>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F8F8F8] hover:text-[#111827] dark:text-white/60 dark:hover:bg-white/10"
              >
                {darkMode
                  ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                }
              </button>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 dark:bg-[#0f0f0f]">
            <Outlet />
          </main>
        </div>
      </div>
      <ToastContainer />
    </AdminUIContext.Provider>
  );
}
