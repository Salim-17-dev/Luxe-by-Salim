import { create } from "zustand";
import { supabase } from "../../lib/supabaseClient";
import { clearLocalAdminSession, setLocalAdminSession } from "../../lib/supabaseRuntime";
import { fetchMe, login as loginRequest, logout as logoutRequest } from "../../services/supabase/admin/adminAuth";

let hydrationPromise = null;
let authSubscription = null;

function mapAdmin(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.name || "Luxe by SaLim Admin",
  };
}

export const useAdminAuthStore = create((set) => ({
  admin: null,
  isAuthenticated: false,
  isLoading: true,
  authSubscription: null,

  hydrate: async () => {
    if (hydrationPromise) return hydrationPromise;

    hydrationPromise = (async () => {
      if (!authSubscription) {
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          const admin = mapAdmin(session?.user);
          if (admin) setLocalAdminSession(admin);
          else clearLocalAdminSession();
          set({ admin, isAuthenticated: Boolean(admin), isLoading: false });
        });

        authSubscription = data.subscription;
        set({ authSubscription });
      }

      try {
        const admin = await fetchMe();
        set({ admin, isAuthenticated: true, isLoading: false });
      } catch {
        clearLocalAdminSession();
        set({ admin: null, isAuthenticated: false, isLoading: false });
      }
    })();

    return hydrationPromise;
  },

  login: async (email, password) => {
    const admin = await loginRequest(email, password);
    const mapped = mapAdmin(admin);
    set({ admin: mapped, isAuthenticated: true, isLoading: false });
    setLocalAdminSession(mapped);
  },

  logout: async () => {
    await logoutRequest();
    clearLocalAdminSession();
    set({ admin: null, isAuthenticated: false, isLoading: false });
  },
}));
