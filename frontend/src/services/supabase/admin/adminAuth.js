import { supabase } from "../../../lib/supabaseClient";

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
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

  const { user } = data;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || "BELLA LUXE Admin",
  };
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function fetchMe() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error("Unauthorized");
  }

  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || "BELLA LUXE Admin",
  };
}
