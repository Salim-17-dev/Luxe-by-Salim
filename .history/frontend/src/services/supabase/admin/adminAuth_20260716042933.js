import { supabase } from "../../../lib/supabaseClient";
import { clearLocalAdminSession, getLocalAdminSession, setLocalAdminSession } from "../../../lib/supabaseRuntime";

function normalizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.name || "BELLA LUXE Admin",
  };
}

export async function login(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("[adminAuth] login failed", error);
      const fallback = getLocalAdminSession();
      if (fallback?.email === email && fallback?.password === password) {
        setLocalAdminSession({ ...fallback, email, password });
        return fallback;
      }
      throw {
        response: {
          status: 422,
          data: {
            errors: {
              email: ["Identifiants de connexion incorrects."],
            },
          },
        },
      };
    }

    const user = normalizeUser(data?.user);
    if (user) {
      setLocalAdminSession({ ...user, password });
    }
    return user;
  } catch (error) {
    console.error("[adminAuth] login exception", error);
    throw error;
  }
}

export async function logout() {
  clearLocalAdminSession();
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.warn("[adminAuth] logout warning", error);
  }
}

export async function fetchMe() {
  const localSession = getLocalAdminSession();
  if (localSession?.email) {
    return normalizeUser(localSession);
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      throw new Error("Unauthorized");
    }

    const normalized = normalizeUser(user);
    if (normalized) {
      setLocalAdminSession(normalized);
    }
    return normalized;
  } catch (error) {
    console.warn("[adminAuth] fetchMe warning", error);
    throw new Error("Unauthorized");
  }
}
