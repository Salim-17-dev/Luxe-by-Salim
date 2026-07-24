import { supabase } from "../../../lib/supabaseClient";
import { demoProducts } from "../demoData";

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

function transformProduct(p) {
  if (!p) return null;
  const price = Number(p.price || 0);
  // compare_at_price might not exist yet — use sale_price as fallback
  const compare_at_price = p.compare_at_price != null
    ? Number(p.compare_at_price)
    : p.sale_price != null
    ? Number(p.sale_price)
    : null;
  // stock_quantity might not exist — use stock
  const stock_quantity = Number(p.stock_quantity ?? p.stock ?? 0);
  const low_stock_threshold = Number(p.low_stock_threshold || 5);

  const images = (p.images || []).map((img) => {
    const src = img.image_url || img.path || img.url || "";
    return {
      id: img.id,
      url: src.startsWith("http")
        ? src
        : src
        ? `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${src}`
        : null,
      display_order: img.display_order ?? img.sort_order ?? 0,
      is_primary: img.is_primary ?? img.sort_order === 0,
    };
  });

  const primaryImageObj = images.find((img) => img.is_primary) || images[0] || null;

  return {
    id: p.id,
    category_id: p.category_id,
    name: { fr: resolveText(p.name) },
    slug: p.slug,
    description: { fr: resolveText(p.description) },
    price,
    compare_at_price,
    stock_quantity,
    low_stock_threshold,
    is_featured: p.is_featured || false,
    is_trending: p.is_trending || false,
    is_active: p.is_active ?? true,
    sku: p.sku || null,
    color: p.color || null,
    labels: Array.isArray(p.labels) ? p.labels : [],
    view_count: p.view_count || 0,
    images,
    primary_image: primaryImageObj?.url || null,
    created_at: p.created_at,
  };
}

async function generateUniqueSlug(nameFr) {
  const base = nameFr
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  let slug = base;
  let i = 1;
  while (true) {
    const { data } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!data) break;
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function fetchAdminProducts(params = {}) {
  let query = supabase
    .from("products")
    .select("*, images:product_images(*)")
    .order("created_at", { ascending: false });

  if (params.search) {
    const term = `%${params.search}%`;
    query = query.or(`sku.ilike.${term},name.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) {
    console.info("[fetchAdminProducts] error, using demo products:", error.message);
    const mapped = demoProducts.map(transformProduct);
    return { data: mapped, meta: { total: mapped.length, per_page: 20, current_page: 1, last_page: Math.ceil(mapped.length / 20) || 1 } };
  }

  // If DB returned empty, use demo products as fallback
  if (!data || data.length === 0) {
    const mapped = demoProducts.map(transformProduct);
    return { data: mapped, meta: { total: mapped.length, per_page: 20, current_page: 1, last_page: Math.ceil(mapped.length / 20) || 1 } };
  }

  const perPage = Number(params.per_page || 20);
  const total = (data || []).length;
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;
  const paginated = (data || []).slice(start, start + perPage);

  return {
    data: paginated.map(transformProduct),
    meta: { total, per_page: perPage, current_page: page, last_page: Math.ceil(total / perPage) || 1 },
  };
}

export async function fetchAdminProduct(id) {
  const { data, error } = await supabase
    .from("products")
    .select("*, images:product_images(*)")
    .eq("id", id)
    .order("sort_order", { foreignTable: "product_images", ascending: true })
    .maybeSingle();

  if (error) {
    console.warn("[fetchAdminProduct] error, using demo product if available:", error.message);
    const numericId = Number(id);
    if (Number.isInteger(numericId) && numericId < 0) {
      const demo = demoProducts.find((p) => p.id === numericId);
      return transformProduct(demo);
    }
    throw error;
  }

  const numericId = Number(id);
  if (!data && Number.isInteger(numericId) && numericId < 0) {
    const demo = demoProducts.find((p) => p.id === numericId);
    return transformProduct(demo);
  }

  return transformProduct(data);
}

export async function createProduct(payload) {
  const nameFr = typeof payload.name === "object" ? payload.name.fr : payload.name;
  const slug = await generateUniqueSlug(nameFr);

  const insertData = {
    category_id: payload.category_id,
    name: payload.name,
    slug,
    description: payload.description || null,
    price: Number(payload.price),
    // Use actual column name 'stock'
    stock: Number(payload.stock_quantity || payload.stock || 0),
    is_featured: payload.is_featured || false,
    is_active: payload.is_active ?? true,
    sku: payload.sku || null,
  };

  // Only add optional columns if they exist in schema
  if (payload.compare_at_price) insertData.compare_at_price = Number(payload.compare_at_price);
  if (payload.color) insertData.color = payload.color;
  if (payload.labels) insertData.labels = payload.labels;
  if (payload.is_trending !== undefined) insertData.is_trending = payload.is_trending;
  if (payload.low_stock_threshold) insertData.low_stock_threshold = Number(payload.low_stock_threshold);

  const { data, error } = await supabase
    .from("products")
    .insert([insertData])
    .select("*, images:product_images(*)")
    .single();

  if (error) throw error;
  return transformProduct(data);
}

export async function updateProduct(id, payload) {
  const updateData = {
    category_id: payload.category_id,
    name: payload.name,
    description: payload.description || null,
    price: Number(payload.price),
    stock: Number(payload.stock_quantity || payload.stock || 0),
    is_featured: payload.is_featured || false,
    is_active: payload.is_active ?? true,
    sku: payload.sku || null,
  };

  if (payload.compare_at_price != null) updateData.compare_at_price = Number(payload.compare_at_price) || null;
  if (payload.color !== undefined) updateData.color = payload.color || null;
  if (payload.labels !== undefined) updateData.labels = payload.labels || [];
  if (payload.is_trending !== undefined) updateData.is_trending = payload.is_trending || false;
  if (payload.low_stock_threshold) updateData.low_stock_threshold = Number(payload.low_stock_threshold);

  const { data, error } = await supabase
    .from("products")
    .update(updateData)
    .eq("id", id)
    .select("*, images:product_images(*)")
    .single();

  if (error) throw error;
  return transformProduct(data);
}

export async function deleteProduct(id) {
  const { data: images } = await supabase
    .from("product_images")
    .select("image_url")
    .eq("product_id", id);

  if (images && images.length > 0) {
    const paths = images
      .map((img) => img.image_url || img.path)
      .filter((p) => p && !p.startsWith("http"));
    if (paths.length > 0) {
      await supabase.storage.from("products").remove(paths);
    }
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadProductImages(productId, files) {
  const { data: existingImages, error: fetchErr } = await supabase
    .from("product_images")
    .select("sort_order, image_url")
    .eq("product_id", productId);

  if (fetchErr) throw fetchErr;

  const nextOrder = existingImages.reduce((max, img) => Math.max(max, img.sort_order || 0), 0) + 1;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const ext = file.name.split(".").pop();
    const filename = `${productId}-${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("products")
      .upload(filename, file);

    if (uploadError) throw uploadError;

    const uploadedPath = uploadData?.path || filename;
    const publicUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${uploadedPath}`;

    const { error: insertErr } = await supabase
      .from("product_images")
      .insert([{
        product_id: productId,
        image_url: publicUrl,
        sort_order: nextOrder + i,
      }]);

    if (insertErr) throw insertErr;
  }

  const { data: allImages, error: allErr } = await supabase
    .from("product_images")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  if (allErr) throw allErr;

  return {
    data: allImages.map((img, idx) => ({
      id: img.id,
      url: img.image_url || img.path || "",
      display_order: img.sort_order ?? idx,
      is_primary: idx === 0,
    })),
  };
}

export async function deleteProductImage(productId, imageId) {
  const { data: img } = await supabase
    .from("product_images")
    .select("image_url, path")
    .eq("id", imageId)
    .maybeSingle();

  const src = img?.image_url || img?.path;
  if (src && !src.startsWith("http")) {
    await supabase.storage.from("products").remove([src]);
  }

  const { error } = await supabase.from("product_images").delete().eq("id", imageId);
  if (error) throw error;
}

export async function reorderProductImages(productId, orderedImageIds) {
  for (let order = 0; order < orderedImageIds.length; order++) {
    const imageId = orderedImageIds[order];
    await supabase
      .from("product_images")
      .update({ sort_order: order })
      .eq("id", imageId);
  }

  const { data: allImages, error: allErr } = await supabase
    .from("product_images")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  if (allErr) throw allErr;

  return {
    data: allImages.map((img, idx) => ({
      id: img.id,
      url: img.image_url || img.path || "",
      display_order: img.sort_order ?? idx,
      is_primary: idx === 0,
    })),
  };
}
