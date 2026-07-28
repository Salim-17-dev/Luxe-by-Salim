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
  // A valid Supabase session is authoritative. Never exchange the password
  // again when a caller submits the login form after authentication.
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session?.access_token && session.user) {
    const user = normalizeUser(session.user);
    if (user) setLocalAdminSession(user);
    return user;
  }

  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (!signInError && signInData?.user) {
    const user = normalizeUser(signInData.user);
    if (user) setLocalAdminSession(user);
    return user;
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
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token || !session.user) {
    clearLocalAdminSession();
    throw new Error("Unauthorized");
  }

  const normalized = normalizeUser(session.user);
  if (normalized) setLocalAdminSession(normalized);
  return normalized;
}
