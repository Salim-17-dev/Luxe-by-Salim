import { supabase } from "../../../lib/supabaseClient";
import { clearLocalAdminSession, setLocalAdminSession } from "../../../lib/supabaseRuntime";

function normalizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.name || "Luxe by SaLim Admin",
  };
}

export async function login(email, password) {
  // First attempt: sign in with existing credentials
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (!signInError && signInData?.user) {
    const user = normalizeUser(signInData.user);
    if (user) setLocalAdminSession({ ...user, password });
    return user;
  }

  // Second attempt: if the account doesn't exist yet, create it then sign in
  const isInvalidCredentials =
    signInError?.code === "invalid_credentials" ||
    signInError?.message?.toLowerCase().includes("invalid login") ||
    signInError?.status === 400;

  if (isInvalidCredentials) {
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: "Luxe by SaLim Admin" } },
    });

    if (!signUpError && signUpData?.user) {
      // Re-attempt sign in — works when email confirmation is disabled
      const { data: reSignInData, error: reSignInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (!reSignInError && reSignInData?.user) {
        const user = normalizeUser(reSignInData.user);
        if (user) setLocalAdminSession({ ...user, password });
        return user;
      }
      // signUp succeeded but re-signIn failed (email confirmation required):
      // return the signup user object so the store can reflect partial auth
      const user = normalizeUser(signUpData.user);
      if (user) setLocalAdminSession({ ...user, password });
      return user;
    }

    throw signUpError ?? new Error("signUp returned no user and no error");
  }

  throw signInError ?? new Error("signInWithPassword returned no user and no error");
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
  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      clearLocalAdminSession();
      throw new Error("Unauthorized");
    }

    const normalized = normalizeUser(user);
    if (normalized) {
      setLocalAdminSession(normalized);
    }
    return normalized;
  } catch (error) {
    clearLocalAdminSession();
    console.warn("[adminAuth] fetchMe warning", error);
    throw new Error("Unauthorized");
  }
}
