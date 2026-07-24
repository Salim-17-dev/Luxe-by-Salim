import { supabase } from "../../lib/supabaseClient";
import { demoCategories } from "./demoData";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,name_ar,slug,is_active,parent_id,created_at,description")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) {
    console.info("[fetchCategories] falling back to demo data:", error?.message || "No categories");
    return { data: demoCategories.map((cat) => ({ ...cat, description: null, children: [] })) };
  }

  const categories = (data || []).map((cat) => ({
    ...cat,
    name: resolveText(cat.name || cat.name_fr || cat.name_ar),
    description: cat.description ? resolveText(cat.description) : null,
    parent_id: cat.parent_id || null,
    display_order: cat.display_order ?? cat.sort_order ?? 0,
    children: [],
  }));

  const byId = Object.fromEntries(categories.map((c) => [c.id, c]));

  // Build tree
  categories.forEach((cat) => {
    if (cat.parent_id && byId[cat.parent_id]) {
      byId[cat.parent_id].children.push(cat);
    }
  });

  // Roots = categories with no parent
  const roots = categories.filter((cat) => !cat.parent_id);

  // If no hierarchy exists, return all as flat roots
  return { data: roots.length > 0 ? roots : categories };
}
