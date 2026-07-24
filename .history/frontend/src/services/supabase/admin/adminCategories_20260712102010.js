import { supabase } from "../../../lib/supabaseClient";
import { demoCategories } from "../demoData";

async function generateUniqueSlug(nameFr) {
  const base = nameFr
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  let slug = base;
  let i = 1;
  while (true) {
    const { data } = await supabase.from("categories").select("id").eq("slug", slug).maybeSingle();
    if (!data) break;
    slug = `${base}-${i}`;
    i++;
  }
  return slug;
}

export async function fetchAdminCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, is_active, image, description, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[fetchAdminCategories] error:", error.message);
    // return demo categories as fallback
    return {
      data: (demoCategories || []).map((c) => ({
        id: c.id,
        name: { fr: c.name, ar: c.name_ar ||  "" },
        slug: c.slug,
        is_active: c.is_active ?? true,
        parent_id: c.parent_id ?? null,
        created_at: null,
      })),
    };
  }

  if (!data || data.length === 0) {
    return {
      data: (demoCategories || []).map((c) => ({
        id: c.id,
        name: { fr: c.name, ar: c.name_ar ||  "" },
        slug: c.slug,
        is_active: c.is_active ?? true,
        parent_id: c.parent_id ?? null,
        created_at: null,
      })),
    };
  }

  return { data };
}

export async function createCategory(payload) {
  const slug = await generateUniqueSlug(payload.name.fr);
  const { data, error } = await supabase
    .from("categories")
    .insert([{ name: payload.name, slug, is_active: payload.is_active }])
    .select()
    .single();

  if (error) throw error;
  return { data };
}

export async function updateCategory(id, payload) {
  const { data, error } = await supabase
    .from("categories")
    .update({ name: payload.name, is_active: payload.is_active })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return { data };
}

export async function deleteCategory(id) {
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
}
