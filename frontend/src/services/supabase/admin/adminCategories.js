import { supabase } from "../../../lib/supabaseClient";

function parseLegacyNameField(name) {
  if (!name) return { fr: "", ar: "" };
  if (typeof name === "object") return { fr: name.fr || "", ar: name.ar || "" };
  if (typeof name === "string") {
    try {
      const parsed = JSON.parse(name);
      if (parsed && typeof parsed === "object") return { fr: parsed.fr || "", ar: parsed.ar || "" };
    } catch (e) {
      // not JSON, treat as fr
      return { fr: name, ar: "" };
    }
  }
  return { fr: String(name), ar: "" };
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
  // Select all columns to be compatible with the actual schema
  const { data, error } = await supabase.from("categories").select("*").order("created_at", { ascending: true });

  if (error) throw error;

  return {
    data: (data || []).map((category) => {
      const legacy = parseLegacyNameField(category.name);
      return {
        ...category,
        // normalize to what Admin UI expects
        name: {
          fr: category.name_fr || category.name || legacy.fr || "",
          ar: category.name_ar || legacy.ar || "",
        },
      };
    }),
  };
}

async function tryInsertUsingFlatColumns(row) {
  return supabase.from("categories").insert([row]).select().single();
}

async function tryInsertUsingLegacyName(row) {
  const payload = {
    ...row,
    name: row.name || "",
  };
  delete payload.name_ar;
  return supabase.from("categories").insert([payload]).select().single();
}

export async function createCategory(payload) {
  const slug = payload.slug || (await generateUniqueSlug(payload.name?.fr || payload.name));
  const row = {
    name_fr: payload.name?.fr || "",
    name: payload.name?.fr || "",
    name_ar: payload.name?.ar || "",
    slug,
    is_active: payload.is_active ?? true,
    parent_id: payload.parent_id || null,
  };

  let res = await tryInsertUsingFlatColumns(row);
  if (res.error && /column .*does not exist/i.test(res.error.message || "")) {
    res = await tryInsertUsingLegacyName(row);
  }

  if (res.error) throw res.error;

  const data = res.data;
  const legacy = parseLegacyNameField(data.name);
  return { data: { ...data, name: { fr: data.name || legacy.fr || "", ar: data.name_ar || legacy.ar || "" } } };
}

export async function updateCategory(id, payload) {
  const row = {
    name_fr: payload.name?.fr || "",
    name: payload.name?.fr || "",
    name_ar: payload.name?.ar || "",
    slug: payload.slug,
    is_active: payload.is_active ?? true,
    parent_id: payload.parent_id || null,
  };

  let res = await supabase.from("categories").update(row).eq("id", id).select().single();
  if (res.error && /column .*does not exist/i.test(res.error.message || "")) {
    const legacyPayload = { ...row, name: row.name };
    delete legacyPayload.name_ar;
    res = await supabase.from("categories").update(legacyPayload).eq("id", id).select().single();
  }

  if (res.error) throw res.error;

  const data = res.data;
  const legacy = parseLegacyNameField(data.name);
  return { data: { ...data, name: { fr: data.name || legacy.fr || "", ar: data.name_ar || legacy.ar || "" } } };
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
