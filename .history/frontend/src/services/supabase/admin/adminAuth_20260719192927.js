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
    // First try normal signin
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!signInError && signInData?.user) {
      const user = normalizeUser(signInData.user);
      if (user) {
        setLocalAdminSession({ ...user, password });
      }
      return user;
    }

    // If signin fails with "Invalid login credentials", try signup (in case it's a new admin)
    if (signInError?.code === 'invalid_credentials') {
      console.log("[adminAuth] Signin failed, attempting signup for:", email);
      
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: "BELLA LUXE Admin" }
        }
      });

      if (signUpError) {
        console.error("[adminAuth] signup failed", signUpError);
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

      // After signup, the user has a session even if not confirmed
      if (signUpData?.user) {
        const user = normalizeUser(signUpData.user);
        if (user) {
          setLocalAdminSession({ ...user, password });
        }
        return user;
      }

      throw new Error("Signup succeeded but no user returned");
    }

    console.error("[adminAuth] login failed", signInError);
    
    // Check local fallback
    const fallback = getLocalAdminSession();
    if (fallback?.email === email && fallback?.password === password) {
      setLocalAdminSession({ ...fallback, email, password });
      return fallback;
    }

    throw signInError || new Error("Login failed");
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
