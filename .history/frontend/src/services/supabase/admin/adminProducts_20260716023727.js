import { supabase } from "../../../lib/supabaseClient";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") {
    const text = val.trim();
    if (text.startsWith("{")) {
      try {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === "object") return parsed.fr || parsed.ar || Object.values(parsed)[0] || "";
      } catch {
        // ignore
      }
    }
    return text;
  }
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

function getBucketPathFromUrl(src) {
  if (!src || typeof src !== "string") return null;
  const prefix = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/`;
  if (src.startsWith(prefix)) return src.slice(prefix.length);
  if (src.startsWith("http")) return null;
  return src;
}

function normalizeProductImageUrl(src) {
  if (!src) return null;
  if (typeof src !== "string") return null;
  const trimmed = src.trim();
  if (trimmed.startsWith("http")) return trimmed;
  return `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${trimmed}`;
}

async function setProductPrimaryImage(productId, imageUrl) {
  const { error } = await supabase.from("products").update({ image: imageUrl || null }).eq("id", productId);
  if (error) {
    console.error("[setProductPrimaryImage] supabase error:", error);
    throw error;
  }
}

function transformProduct(product) {
  if (!product) return null;
  const price = Number(product.price || 0);
  const salePrice = product.sale_price != null ? Number(product.sale_price) : null;
  const stock = Number(product.stock ?? 0);
  const lowStockThreshold = Number(product.low_stock_threshold || 5);

  const fallbackImage = normalizeProductImageUrl(product.image);
  const images = (product.images || []).map((img) => {
    const src = img.image_url || img.path || img.url || "";
    const url = src
      ? src.startsWith("http")
        ? src
        : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${src}`
      : null;
    return {
      id: img.id,
      url,
      path: img.path || getBucketPathFromUrl(img.image_url) || getBucketPathFromUrl(img.url) || null,
      display_order: img.display_order ?? img.sort_order ?? 0,
      is_primary: img.is_primary ?? img.sort_order === 0,
    };
  });

  if (images.length === 0 && fallbackImage) {
    images.push({ id: null, url: fallbackImage, path: getBucketPathFromUrl(product.image) || product.image, display_order: 0, is_primary: true });
  }

  const primaryImageObj = images.find((img) => img.is_primary) || images[0] || null;

  return {
    id: product.id,
    category_id: product.category_id,
    // New flat multilingual columns
    name_fr: product.name_fr || "",
    name_ar: product.name_ar || "",
    description_fr: product.description_fr || "",
    description_ar: product.description_ar || "",
    slug: product.slug,
    price,
    sale_price: salePrice,
    stock,
    low_stock_threshold: lowStockThreshold,
    is_featured: product.is_featured || false,
    is_trending: product.is_trending || false,
    is_active: product.is_active ?? true,
    sku: product.sku || null,
    color: product.color || null,
    labels: Array.isArray(product.labels) ? product.labels : [],
    view_count: product.view_count || 0,
    images,
    primary_image: primaryImageObj?.url || fallbackImage || null,
    created_at: product.created_at,
  };
}

async function generateUniqueSlug(nameFr) {
  const base = String(nameFr || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  let slug = base || `product-${Date.now()}`;
  let index = 1;
  while (true) {
    const { data } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
    if (!data) break;
    slug = `${base}-${index++}`;
  }
  return slug;
}

export async function fetchAdminProducts(params = {}) {
  let query = supabase.from("products").select("*, images:product_images(*)").order("created_at", { ascending: false });

  if (params.search) {
    const term = `%${params.search}%`;
    query = query.or(`sku.ilike.${term},name_fr.ilike.${term},name_ar.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error) throw error;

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

  if (error) throw error;
  return transformProduct(data);
}

export async function createProduct(payload) {
  const nameFr = typeof payload.name_fr === "string" ? payload.name_fr : (typeof payload.name === "object" ? payload.name.fr : payload.name) || "";
  const slug = await generateUniqueSlug(nameFr);

  const insertData = {
    category_id: payload.category_id || null,
    name_fr: payload.name_fr || "",
    name_ar: payload.name_ar || "",
    description_fr: payload.description_fr || null,
    description_ar: payload.description_ar || null,
    slug,
    price: Number(payload.price || 0),
    stock: Number(payload.stock || 0),
    is_featured: payload.is_featured || false,
    is_active: payload.is_active ?? true,
    sku: payload.sku || null,
  };

  // If caller provided a file in payload.image, upload it and set top-level image
  if (payload.image) {
    const ext = payload.image.name.split(".").pop();
    const filename = `${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await supabase.storage.from("products").upload(filename, payload.image);
    if (uploadError) {
      console.error("[createProduct] upload error:", uploadError);
      throw uploadError;
    }
    const { data: publicData } = supabase.storage.from("products").getPublicUrl(uploadData.path || filename);
    insertData.image = publicData?.publicUrl || `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${uploadData.path || filename}`;
  }

  if (payload.sale_price != null) insertData.sale_price = Number(payload.sale_price);
  if (payload.color) insertData.color = payload.color;
  if (payload.labels) insertData.labels = payload.labels;
  if (payload.is_trending !== undefined) insertData.is_trending = payload.is_trending;
  if (payload.low_stock_threshold != null) insertData.low_stock_threshold = Number(payload.low_stock_threshold);

  const { data, error } = await supabase.from("products").insert([insertData]).select("*, images:product_images(*)").single();
  if (error) throw error;
  return transformProduct(data);
}

export async function updateProduct(id, payload) {
  const updateData = {
    category_id: payload.category_id || null,
    name_fr: payload.name_fr || "",
    name_ar: payload.name_ar || "",
    description_fr: payload.description_fr || null,
    description_ar: payload.description_ar || null,
    price: Number(payload.price || 0),
    stock: Number(payload.stock || 0),
    is_featured: payload.is_featured || false,
    is_active: payload.is_active ?? true,
    sku: payload.sku || null,
  };

  if (payload.sale_price != null) updateData.sale_price = Number(payload.sale_price) || null;
  if (payload.color !== undefined) updateData.color = payload.color || null;
  if (payload.labels !== undefined) updateData.labels = payload.labels || [];
  if (payload.is_trending !== undefined) updateData.is_trending = payload.is_trending || false;
  if (payload.low_stock_threshold != null) updateData.low_stock_threshold = Number(payload.low_stock_threshold);

  // If caller provided a file in payload.image, upload it and update top-level image
  if (payload.image) {
    const ext = payload.image.name.split(".").pop();
    const filename = `${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await supabase.storage.from("products").upload(filename, payload.image);
    if (uploadError) {
      console.error("[updateProduct] upload error:", uploadError);
      throw uploadError;
    }
    const { data: publicData } = supabase.storage.from("products").getPublicUrl(uploadData.path || filename);
    updateData.image = publicData?.publicUrl || `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${uploadData.path || filename}`;
  }

  const { data, error } = await supabase.from("products").update(updateData).eq("id", id).select("*, images:product_images(*)").single();
  if (error) throw error;
  return transformProduct(data);
}

export async function deleteProduct(id) {
  const { data: orderItems, error: orderItemsError } = await supabase.from("order_items").select("id").eq("product_id", id);
  if (orderItemsError) throw orderItemsError;
  if ((orderItems || []).length > 0) {
    throw new Error("This product is referenced by existing orders.");
  }

  const { data: images } = await supabase.from("product_images").select("image_url, path, url").eq("product_id", id);
  if (images && images.length > 0) {
    const paths = images
      .map((img) => getBucketPathFromUrl(img.image_url) || img.path || img.url)
      .filter((path) => path);
    if (paths.length > 0) {
      await supabase.storage.from("products").remove(paths);
    }
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadProductImages(productId, files) {
  const { data: existingImages, error: fetchErr } = await supabase.from("product_images").select("sort_order, image_url, path").eq("product_id", productId);
  if (fetchErr) throw fetchErr;

  const { data: product, error: productErr } = await supabase.from("products").select("image").eq("id", productId).maybeSingle();
  if (productErr) throw productErr;
  const shouldSetProductImage = !product?.image;

  const nextOrder = existingImages.reduce((max, img) => Math.max(max, img.sort_order || 0), 0) + 1;

  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    const ext = file.name.split(".").pop();
    const filename = `${productId}-${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage.from("products").upload(filename, file);
    if (uploadError) {
      console.error("[uploadProductImages] upload error:", uploadError);
      throw uploadError;
    }

    const uploadedPath = uploadData?.path || filename;
    const { data: publicData } = supabase.storage.from("products").getPublicUrl(uploadedPath);
    const publicUrl = publicData?.publicUrl || `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${uploadedPath}`;

    const { error: insertErr } = await supabase.from("product_images").insert([
      { product_id: productId, image_url: publicUrl, path: uploadedPath, sort_order: nextOrder + index },
    ]);
    if (insertErr) throw insertErr;
  }

  const { data: allImages, error: allErr } = await supabase.from("product_images").select("*").eq("product_id", productId).order("sort_order", { ascending: true });
  if (allErr) throw allErr;

  if (shouldSetProductImage && allImages && allImages.length > 0) {
    const firstUrl = normalizeProductImageUrl(allImages[0].image_url || allImages[0].path || allImages[0].url);
    if (firstUrl) {
      await setProductPrimaryImage(productId, firstUrl);
    }
  }

  return {
    data: allImages.map((img, idx) => {
      const src = img.image_url || img.path || img.url || "";
      return {
        id: img.id,
        url: src
          ? src.startsWith("http")
            ? src
            : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${src}`
          : null,
        path: img.path || getBucketPathFromUrl(img.image_url) || getBucketPathFromUrl(img.url) || null,
        display_order: img.sort_order ?? idx,
        is_primary: idx === 0,
      };
    }),
  };
}

export async function deleteProductImage(productId, imageId) {
  const { data: img } = await supabase.from("product_images").select("image_url, path, url").eq("id", imageId).maybeSingle();
  const path = getBucketPathFromUrl(img?.image_url) || img?.path || img?.url;
  if (path) {
    await supabase.storage.from("products").remove([path]);
  }

  const { error: deleteErr } = await supabase.from("product_images").delete().eq("id", imageId);
  if (deleteErr) throw deleteErr;

  const { data: nextImage, error: nextErr } = await supabase
    .from("product_images")
    .select("image_url, path, url")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (nextErr) throw nextErr;

  const nextImageUrl = normalizeProductImageUrl(nextImage?.image_url || nextImage?.path || nextImage?.url);
  await setProductPrimaryImage(productId, nextImageUrl);

  const { data: remainingImages, error: remainingErr } = await supabase
    .from("product_images")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });
  if (remainingErr) throw remainingErr;

  return {
    data: (remainingImages || []).map((img, idx) => {
      const src = img.image_url || img.path || img.url || "";
      return {
        id: img.id,
        url: src
          ? src.startsWith("http")
            ? src
            : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${src}`
          : null,
        path: img.path || getBucketPathFromUrl(img.image_url) || getBucketPathFromUrl(img.url) || null,
        display_order: img.sort_order ?? idx,
        is_primary: idx === 0,
      };
    }),
  };
}

export async function reorderProductImages(productId, orderedImageIds) {
  for (let order = 0; order < orderedImageIds.length; order++) {
    const imageId = orderedImageIds[order];
    await supabase.from("product_images").update({ sort_order: order }).eq("id", imageId);
  }

  const { data: allImages, error: allErr } = await supabase.from("product_images").select("*").eq("product_id", productId).order("sort_order", { ascending: true });
  if (allErr) throw allErr;

  const firstUrl = normalizeProductImageUrl(allImages?.[0]?.image_url || allImages?.[0]?.path || allImages?.[0]?.url);
  await setProductPrimaryImage(productId, firstUrl);

  return {
    data: allImages.map((img, idx) => {
      const src = img.image_url || img.path || img.url || "";
      return {
        id: img.id,
        url: src
          ? src.startsWith("http")
            ? src
            : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${src}`
          : null,
        path: img.path || getBucketPathFromUrl(img.image_url) || getBucketPathFromUrl(img.url) || null,
        display_order: img.sort_order ?? idx,
        is_primary: idx === 0,
      };
    }),
  };
}
