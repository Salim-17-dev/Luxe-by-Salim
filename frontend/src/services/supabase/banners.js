import { supabase } from "../../lib/supabaseClient";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

export async function fetchBanners() {
  const { data, error } = await supabase
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[fetchBanners] error:", error.message);
    return { data: [] };
  }

  const mapped = (data || []).map((b) => ({
    ...b,
    title: resolveText(b.title),
    subtitle: b.subtitle ? resolveText(b.subtitle) : null,
    image_url: (() => {
      const src = b.image_path || b.image || "";
      if (!src) return null;
      return src.startsWith("http")
        ? src
        : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/banners/${src}`;
    })(),
    link_url: b.link_url || b.url || b.link || null,
    display_order: b.display_order ?? b.sort_order ?? 0,
  }));

  return { data: mapped };
}
