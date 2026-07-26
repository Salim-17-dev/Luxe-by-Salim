import { create } from "zustand";
import { supabase } from "../../lib/supabaseClient";
import { clearLocalAdminSession, getLocalAdminSession, setLocalAdminSession } from "../../lib/supabaseRuntime";
import { fetchMe, login as loginRequest, logout as logoutRequest } from "../../services/supabase/admin/adminAuth";

function mapAdmin(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    // user_metadata exists on raw Supabase user; `name` exists on already-normalized objects
    name: user.user_metadata?.name || user.name || "Luxe by SaLim Admin",
  };
}

export const useAdminAuthStore = create((set) => ({
  admin: null,
  isAuthenticated: false,
  isLoading: true,
  authSubscription: null,

  hydrate: async () => {
    try {
      const admin = await fetchMe();
      set({ admin, isAuthenticated: true, isLoading: false });
      setLocalAdminSession(admin);
    } catch {
      clearLocalAdminSession();
      set({ admin: null, isAuthenticated: false, isLoading: false });
    }

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const admin = mapAdmin(session?.user);
      set({
        admin,
        isAuthenticated: Boolean(admin),
        isLoading: false,
      });
    });

    set({ authSubscription: data.subscription });
  },

  login: async (email, password) => {
    const admin = await loginRequest(email, password);
    const mapped = mapAdmin(admin);
    set({ admin: mapped, isAuthenticated: true, isLoading: false });
    setLocalAdminSession({ ...mapped, password });
  },

  logout: async () => {
    await logoutRequest();
    clearLocalAdminSession();
    set({ admin: null, isAuthenticated: false, isLoading: false });
  },
}));
