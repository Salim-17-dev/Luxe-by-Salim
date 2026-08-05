import { supabase } from "../../../lib/supabaseClient";
import { createLocalId, fileToDataUrl, readLocalJSON, writeLocalJSON } from "../../../lib/supabaseRuntime";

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
  if (trimmed.startsWith("http") || trimmed.startsWith("data:")) return trimmed;
  return `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${trimmed}`;
}

function readLocalProducts() {
  const items = readLocalJSON("admin-products", []);
  return Array.isArray(items) ? items : [];
}

function writeLocalProducts(items) {
  writeLocalJSON("admin-products", items);
}

function getLocalProductById(productId) {
  return readLocalProducts().find((item) => String(item.id) === String(productId)) || null;
}

function syncLocalProduct(product) {
  const items = readLocalProducts();
  const existingIndex = items.findIndex((item) => String(item.id) === String(product.id));
  if (existingIndex >= 0) {
    items[existingIndex] = { ...items[existingIndex], ...product };
  } else {
    items.unshift(product);
  }
  writeLocalProducts(items);
  return product;
}

async function getProductUpdateSession() {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    const err = new Error("notAuthenticated");
    err.code = "not_authenticated";
    throw err;
  }

  return user;
}

async function setProductPrimaryImage(productId, imageUrl) {
  const { error } = await supabase.from("products").update({ image: imageUrl || null }).eq("id", productId);
  if (error) {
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
  try {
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
  } catch (error) {
    const localProducts = readLocalProducts();
    const perPage = Number(params.per_page || 20);
    const total = localProducts.length;
    const page = Number(params.page || 1);
    const start = (page - 1) * perPage;
    const paginated = localProducts.slice(start, start + perPage);
    return {
      data: paginated.map(transformProduct),
      meta: { total, per_page: perPage, current_page: page, last_page: Math.ceil(total / perPage) || 1 },
    };
  }
}

export async function fetchAdminProduct(id) {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*, images:product_images(*)")
      .eq("id", id)
      .order("sort_order", { foreignTable: "product_images", ascending: true })
      .maybeSingle();

    if (error) throw error;
    return transformProduct(data);
  } catch (error) {
    return transformProduct(getLocalProductById(id));
  }
}

export async function createProduct(payload) {
  try {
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

    if (payload.image) {
      const ext = payload.image.name ? payload.image.name.split(".").pop() : "png";
      const filename = `${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from("products").upload(filename, payload.image);
      if (uploadError) {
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
  } catch (error) {
    const localProduct = {
      id: createLocalId("product"),
      category_id: payload.category_id || null,
      name_fr: payload.name_fr || "",
      name_ar: payload.name_ar || "",
      description_fr: payload.description_fr || null,
      description_ar: payload.description_ar || null,
      slug: payload.slug || `product-${Date.now()}`,
      price: Number(payload.price || 0),
      stock: Number(payload.stock || 0),
      is_featured: payload.is_featured || false,
      is_active: payload.is_active ?? true,
      sku: payload.sku || null,
      image: null,
      images: [],
      sale_price: payload.sale_price != null ? Number(payload.sale_price) : null,
      color: payload.color || null,
      labels: payload.labels || [],
      is_trending: payload.is_trending || false,
      low_stock_threshold: payload.low_stock_threshold != null ? Number(payload.low_stock_threshold) : 5,
      created_at: new Date().toISOString(),
    };
    if (payload.image) {
      try {
        localProduct.image = await fileToDataUrl(payload.image);
        localProduct.images = [{ id: createLocalId("image"), url: localProduct.image, path: null, display_order: 0, is_primary: true }];
      } catch (imageError) {
      }
    }
    syncLocalProduct(localProduct);
    return transformProduct(localProduct);
  }
}

export async function updateProduct(id, payload) {
  try {
    await getProductUpdateSession();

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

    if (payload.image) {
      const ext = payload.image.name ? payload.image.name.split(".").pop() : "png";
      const filename = `${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
      const { data: uploadData, error: uploadError } = await supabase.storage.from("products").upload(filename, payload.image);
      if (uploadError) {
        throw uploadError;
      }
      const { data: publicData } = supabase.storage.from("products").getPublicUrl(uploadData.path || filename);
      updateData.image = publicData?.publicUrl || `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${uploadData.path || filename}`;
    }

    const { data, error } = await supabase.from("products").update(updateData).eq("id", id).select("*, images:product_images(*)").single();
    if (error) throw error;
    return transformProduct(data);
  } catch (error) {
    // A product loaded from Supabase must never look saved when its remote
    // update was rejected (for example because its access token is missing).
    if (!String(id).startsWith("product-")) throw error;

    const existing = getLocalProductById(id) || {};
    const updated = {
      ...existing,
      id: Number(id),
      category_id: payload.category_id || null,
      name_fr: payload.name_fr || existing.name_fr || "",
      name_ar: payload.name_ar || existing.name_ar || "",
      description_fr: payload.description_fr || existing.description_fr || null,
      description_ar: payload.description_ar || existing.description_ar || null,
      price: Number(payload.price || existing.price || 0),
      stock: Number(payload.stock || existing.stock || 0),
      is_featured: payload.is_featured || false,
      is_active: payload.is_active ?? existing.is_active ?? true,
      sku: payload.sku || existing.sku || null,
      sale_price: payload.sale_price != null ? Number(payload.sale_price) : existing.sale_price || null,
      color: payload.color !== undefined ? payload.color : existing.color || null,
      labels: payload.labels !== undefined ? payload.labels : existing.labels || [],
      is_trending: payload.is_trending !== undefined ? payload.is_trending : existing.is_trending || false,
      low_stock_threshold: payload.low_stock_threshold != null ? Number(payload.low_stock_threshold) : existing.low_stock_threshold || 5,
      images: existing.images || [],
      created_at: existing.created_at || new Date().toISOString(),
    };
    if (payload.image) {
      try {
        updated.image = await fileToDataUrl(payload.image);
        updated.images = [{ id: createLocalId("image"), url: updated.image, path: null, display_order: 0, is_primary: true }];
      } catch (imageError) {
      }
    }
    syncLocalProduct(updated);
    return transformProduct(updated);
  }
}

export async function deleteProduct(id) {
  try {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!session?.access_token || !session.user) {
      throw new Error("Session admin invalide. Veuillez vous reconnecter.");
    }

    const { data: orderItems, error: orderItemsError } = await supabase.from("order_items").select("id").eq("product_id", id);
    if (orderItemsError) throw orderItemsError;
    if ((orderItems || []).length > 0) {
      throw new Error("Ce produit est lié à des commandes existantes et ne peut pas être supprimé.");
    }

    const { data: images } = await supabase.from("product_images").select("image_url").eq("product_id", id);
    if (images && images.length > 0) {
      const paths = images
        .map((img) => getBucketPathFromUrl(img.image_url))
        .filter(Boolean);
      if (paths.length > 0) {
        await supabase.storage.from("products").remove(paths);
      }
    }

    const { data: existingProduct, error: existingErr } = await supabase
      .from("products")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (existingErr) throw existingErr;
    if (!existingProduct) {
      throw new Error("Produit introuvable ou déjà supprimé.");
    }

    const { data: deletedProduct, error: deleteErr } = await supabase
      .from("products")
      .delete()
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (deleteErr) {
      if (deleteErr.status === 406 || /Cannot coerce.*single/.test(deleteErr.message || "")) {
        throw new Error(
          "La suppression a échoué. Vérifiez les permissions d'accès au produit dans Supabase et assurez-vous que la session admin est valide."
        );
      }
      throw deleteErr;
    }
    if (!deletedProduct || !deletedProduct.id) {
      throw new Error(
        "La suppression a échoué. Vérifiez les permissions d'accès au produit dans Supabase et assurez-vous que la session admin est valide."
      );
    }

    // Sync local cache on success
    const items = readLocalProducts().filter((item) => String(item.id) !== String(id));
    writeLocalProducts(items);
  } catch (error) {
    // Re-throw so the UI can display the error toast
    throw error;
  }
}

export async function uploadProductImages(productId, files) {
  try {
    const normalizedFiles = Array.isArray(files) ? files : Array.from(files || []);
    
    if (!productId || normalizedFiles.length === 0) {
      return { data: [] };
    }

    const { data: existingImages, error: fetchErr } = await supabase.from("product_images").select("sort_order, image_url").eq("product_id", productId);
    if (fetchErr) throw fetchErr;

    const { data: product, error: productErr } = await supabase.from("products").select("image").eq("id", productId).maybeSingle();
    if (productErr) throw productErr;
    const shouldSetProductImage = !product?.image;

    const nextOrder = existingImages.reduce((max, img) => Math.max(max, img.sort_order || 0), 0) + 1;

    for (let index = 0; index < normalizedFiles.length; index++) {
      const file = normalizedFiles[index];
      const ext = file.name.split(".").pop();
      const filename = `${productId}-${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;

      const { data: uploadData, error: uploadError } = await supabase.storage.from("products").upload(filename, file);
      if (uploadError) {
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
      await setProductPrimaryImage(productId, firstUrl);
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
  } catch (error) {
    const localProduct = getLocalProductById(productId);
    const localImages = [];
    for (const file of Array.from(files || [])) {
      try {
        const url = await fileToDataUrl(file);
        localImages.push({ id: createLocalId("image"), url, path: null, display_order: localImages.length, is_primary: localImages.length === 0 });
      } catch (imageError) {
      }
    }
    if (localProduct) {
      const merged = [...(localProduct.images || []), ...localImages];
      const updatedProduct = { ...localProduct, images: merged, image: merged[0]?.url || localProduct.image || null };
      syncLocalProduct(updatedProduct);
      return { data: merged.map((img, idx) => ({ ...img, display_order: idx, is_primary: idx === 0 })) };
    }
    return { data: localImages.map((img, idx) => ({ ...img, display_order: idx, is_primary: idx === 0 })) };
  }
}

export async function deleteProductImage(productId, imageId) {
  try {
    const { data: img } = await supabase.from("product_images").select("image_url").eq("id", imageId).maybeSingle();
    const path = getBucketPathFromUrl(img?.image_url) || img?.path || img?.url;
    if (path) {
      await supabase.storage.from("products").remove([path]);
    }

    const { error: deleteErr } = await supabase.from("product_images").delete().eq("id", imageId);
    if (deleteErr) throw deleteErr;

    const { data: nextImage, error: nextErr } = await supabase
      .from("product_images")
      .select("image_url")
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
  } catch (error) {
    const localProduct = getLocalProductById(productId);
    const remainingImages = (localProduct?.images || []).filter((img) => String(img.id) !== String(imageId));
    const updated = { ...localProduct, images: remainingImages, image: remainingImages[0]?.url || null };
    syncLocalProduct(updated);
    return { data: remainingImages.map((img, idx) => ({ ...img, display_order: idx, is_primary: idx === 0 })) };
  }
}

export async function reorderProductImages(productId, orderedImageIds) {
  try {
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
  } catch (error) {
    const localProduct = getLocalProductById(productId);
    if (!localProduct) return { data: [] };
    const reordered = (localProduct.images || []).map((img, idx) => ({ ...img, display_order: idx, is_primary: idx === 0 }));
    const updatedProduct = { ...localProduct, images: reordered, image: reordered[0]?.url || localProduct.image || null };
    syncLocalProduct(updatedProduct);
    return { data: reordered };
  }
}
