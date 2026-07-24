import { supabase } from "../../../lib/supabaseClient";

function normalizeName(name) {
  if (typeof name === "string") return { fr: name, ar: "" };
  if (name && typeof name === "object") return { fr: name.fr || "", ar: name.ar || "" };
  return { fr: "", ar: "" };
}

async function generateUniqueSlug(nameFr) {
  const base = String(nameFr || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  let slug = base || `categorie-${Date.now()}`;
  let index = 1;
  while (true) {
    const { data } = await supabase.from("categories").select("id").eq("slug", slug).maybeSingle();
    if (!data) break;
    slug = `${base}-${index++}`;
  }
  return slug;
}

export async function fetchAdminCategories() {
  const { data, error } = await supabase.from("categories").select("id, name, slug, is_active, parent_id, created_at").order("created_at", { ascending: true });
  if (error) throw error;
  return { data: (data || []).map((category) => ({ ...category, name: normalizeName(category.name) })) };
}

export async function createCategory(payload) {
  const slug = payload.slug || (await generateUniqueSlug(payload.name?.fr || payload.name));
  const { data, error } = await supabase
    .from("categories")
    .insert([{ name: payload.name, slug, is_active: payload.is_active ?? true, parent_id: payload.parent_id || null }])
    .select()
    .single();

  if (error) throw error;
  return { data: { ...data, name: normalizeName(data.name) } };
}

export async function updateCategory(id, payload) {
  const { data, error } = await supabase
    .from("categories")
    .update({ name: payload.name, slug: payload.slug, is_active: payload.is_active ?? true, parent_id: payload.parent_id || null })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return { data: { ...data, name: normalizeName(data.name) } };
}

export async function deleteCategory(id) {
  const [{ data: products }, { data: children }] = await Promise.all([
    supabase.from("products").select("id").eq("category_id", id),
    supabase.from("categories").select("id").eq("parent_id", id),
  ]);

  if ((products || []).length > 0 || (children || []).length > 0) {
    throw new Error("This category cannot be deleted because it contains products or subcategories.");
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
}
