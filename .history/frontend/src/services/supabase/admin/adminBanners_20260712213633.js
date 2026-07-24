import { supabase } from "../../../lib/supabaseClient";
import { demoBanners } from "../demoData";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") {
    const t = val.trim();
    if (t.startsWith("{")) {
      try {
        const p = JSON.parse(t);
        if (p && typeof p === "object") return p.fr || p.ar || Object.values(p)[0] || "";
      } catch (e) {
        // ignore
      }
    }
    return val;
  }
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

export async function fetchAdminBanners() {
  const { data, error } = await supabase
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.info("[fetchAdminBanners] error, using demo banners:", error.message);
    const mappedDemo = (demoBanners || []).map((b, idx) => ({
      id: b.id ?? -(200 + idx),
      title: b.title,
      subtitle: b.subtitle || null,
      image_url: b.image_url || null,
      display_order: idx,
      link_url: b.link_url || null,
      is_active: true,
    }));
    return { data: mappedDemo };
  }

  const mapped = (data || []).map((b) => ({
    ...b,
    title: resolveText(b.title),
    subtitle: b.subtitle ? resolveText(b.subtitle) : null,
    // Normalize image URL: actual column is 'image'
    image_url: (() => {
      const src = b.image_path || b.image || "";
      if (!src) return null;
      return src.startsWith("http")
        ? src
        : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/banners/${src}`;
    })(),
    // Normalize ordering
    display_order: b.display_order ?? b.sort_order ?? 0,
    link_url: b.link_url || b.url || b.link || null,
  }));

  if (!mapped || mapped.length === 0) {
    const mappedDemo = (demoBanners || []).map((b, idx) => ({
      id: b.id ?? -(200 + idx),
      title: b.title,
      subtitle: b.subtitle || null,
      image_url: b.image_url || null,
      display_order: idx,
      link_url: b.link_url || null,
      is_active: true,
    }));
    return { data: mappedDemo };
  }

  return { data: mapped };
}

export async function createBanner(fields) {
  let image = "";
  if (fields.image) {
    const ext = fields.image.name.split(".").pop();
    const filename = `${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("banners")
      .upload(filename, fields.image);

    if (uploadError) throw uploadError;
    image = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/banners/${uploadData.path}`;
  }

  const { data, error } = await supabase
    .from("banners")
    .insert([{
      title: fields.title,
      subtitle: fields.subtitle || null,
      image,
      sort_order: Number(fields.display_order || fields.sort_order || 0),
      is_active: fields.is_active,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateBanner(id, fields) {
  const updateData = {
    title: fields.title,
    subtitle: fields.subtitle || null,
    sort_order: Number(fields.display_order || fields.sort_order || 0),
    is_active: fields.is_active,
  };

  if (fields.image) {
    const ext = fields.image.name.split(".").pop();
    const filename = `${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("banners")
      .upload(filename, fields.image);

    if (uploadError) throw uploadError;
    updateData.image = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/banners/${uploadData.path}`;
  }

  const { data, error } = await supabase
    .from("banners")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteBanner(id) {
  const { data: banner } = await supabase
    .from("banners")
    .select("image")
    .eq("id", id)
    .maybeSingle();

  if (banner?.image && !banner.image.startsWith("http")) {
    await supabase.storage.from("banners").remove([banner.image]);
  }

  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) throw error;
}
