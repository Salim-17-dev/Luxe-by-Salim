import { supabase } from "../../lib/supabaseClient";
import { demoCategories } from "./demoData";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

function parseLegacyNameField(name) {
  if (!name) return { fr: "", ar: "" };
  if (typeof name === "object") return { fr: name.fr || "", ar: name.ar || "" };
  if (typeof name === "string") {
    try {
      const parsed = JSON.parse(name);
      if (parsed && typeof parsed === "object") return { fr: parsed.fr || "", ar: parsed.ar || "" };
    } catch (e) {
      return { fr: name, ar: "" };
    }
  }
  return { fr: String(name), ar: "" };
}

export async function fetchCategories() {
  // Select all to be compatible with the actual schema
  const { data, error } = await supabase.from("categories").select("*").eq("is_active", true).order("created_at", { ascending: true });

  if (error) throw error;
  if (!data || data.length === 0) return { data: [] };

  const categories = (data || []).map((cat) => {
    const legacy = parseLegacyNameField(cat.name);
    const nameFr = cat.name || legacy.fr || "";
    const nameAr = cat.name_ar || legacy.ar || "";
    const description = cat.description_fr || cat.description_ar || cat.description || null;

    return {
      ...cat,
      name: resolveText(nameFr || nameAr),
      name: nameFr,
      name_ar: nameAr,
      description: description ? resolveText(description) : null,
      parent_id: cat.parent_id || null,
      display_order: cat.display_order ?? cat.sort_order ?? 0,
      children: [],
    };
  });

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
