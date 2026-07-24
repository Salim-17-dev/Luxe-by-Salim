import { supabase } from "../../lib/supabaseClient";
import { demoProducts } from "./demoData";

function resolveText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.fr || val.ar || Object.values(val)[0] || "";
  return String(val);
}

function transformProduct(p) {
  if (!p) return null;
  const price = Number(p.price || 0);
  // compare_at_price might not exist yet — use sale_price as alias
  const compare_at_price =
    p.compare_at_price != null
      ? Number(p.compare_at_price)
      : p.sale_price != null
      ? Number(p.sale_price)
      : null;
  // Actual column is 'stock', stock_quantity may be added later
  const stock_quantity = Number(p.stock_quantity ?? p.stock ?? 0);
  const low_stock_threshold = Number(p.low_stock_threshold || 5);

  const images = (p.images || []).map((img) => {
    const src = img.image_url || img.path || img.url || "";
    return {
      id: img.id,
      url: src
        ? src.startsWith("http")
          ? src
          : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/products/${src}`
        : null,
      // Actual column is 'sort_order', display_order may be added later
      display_order: img.display_order ?? img.sort_order ?? 0,
      is_primary: img.is_primary ?? (img.sort_order === 0),
    };
  });

  const primaryImageObj = images.find((img) => img.is_primary) || images[0] || null;

  return {
    id: p.id,
    category_id: p.category_id,
    category: p.category
      ? {
          id: p.category.id,
          name_fr: p.category.name_fr || p.category.name?.fr || "",
          name_ar: p.category.name_ar || p.category.name?.ar || "",
          slug: p.category.slug,
          parent_id: p.category.parent_id || null,
        }
      : null,
    // New flat multilingual columns
    name_fr: p.name_fr || "",
    name_ar: p.name_ar || "",
    description_fr: p.description_fr || "",
    description_ar: p.description_ar || "",
    slug: p.slug,
    price,
    compare_at_price,
    stock_quantity,
    is_out_of_stock: stock_quantity <= 0,
    is_low_stock: stock_quantity > 0 && stock_quantity <= low_stock_threshold,
    is_featured: p.is_featured || false,
    is_trending: p.is_trending || false,
    labels: Array.isArray(p.labels) ? p.labels : [],
    sku: p.sku || null,
    color: p.color || null,
    low_stock_threshold,
    images,
    primary_image: primaryImageObj?.url || null,
  };
}

function isEmptyResponse(data) {
  return !Array.isArray(data) || data.length === 0;
}

export async function fetchProducts(params = {}) {
  // Select only needed columns to reduce data transfer
  let query = supabase
    .from("products")
    .select(`
      id,
      image,
      slug,
      name_fr,
      name_ar,
      description_fr,
      description_ar,
      category_id,
      price,
      compare_at_price,
      sale_price,
      stock,
      stock_quantity,
      low_stock_threshold,
      sku,
      color,
      is_featured,
      is_trending,
      labels,
      created_at,
      view_count,
      category:categories(id,name_fr,name_ar,slug,parent_id),
      images:product_images(id,image_url,path,url,display_order,sort_order,is_primary)
    `, { count: 'exact' })
    .eq("is_active", true)
    .order("sort_order", { foreignTable: "product_images", ascending: true });

  if (params.category_id) {
    // Try to get subcategories (parent_id column may not exist — handle gracefully)
    const { data: subcats, error: subErr } = await supabase
      .from("categories")
      .select("id")
      .or(`id.eq.${params.category_id},parent_id.eq.${params.category_id}`);

    if (!subErr && subcats && subcats.length > 0) {
      query = query.in("category_id", subcats.map((c) => c.id));
    } else {
      query = query.eq("category_id", params.category_id);
    }
  }

  if (params.min_price != null && params.min_price !== "") {
    query = query.gte("price", params.min_price);
  }
  if (params.max_price != null && params.max_price !== "") {
    query = query.lte("price", params.max_price);
  }

  if (params.color) {
    query = query.eq("color", params.color);
  }
  if (params.availability) {
    const threshold = 5;
    if (params.availability === "in_stock") {
      query = query.gt("stock", threshold);
    } else if (params.availability === "low_stock") {
      query = query.lte("stock", threshold).gt("stock", 0);
    } else if (params.availability === "out_of_stock") {
      query = query.lte("stock", 0);
    }
  }

  if (params.featured) {
    query = query.eq("is_featured", true);
  }

  if (params.new_arrival) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    query = query.gte("created_at", thirtyDaysAgo);
  }

  if (params.best_seller) {
    query = query.eq("is_featured", true);
  }

  if (params.trending) {
    query = query.eq("is_featured", true);
  }

  if (params.search) {
    const term = `%${params.search}%`;
    query = query.or(`sku.ilike.${term},name_fr.ilike.${term},name_ar.ilike.${term}`);
  }

  if (params.sort) {
    if (params.sort === "price_asc") {
      query = query.order("price", { ascending: true });
    } else if (params.sort === "price_desc") {
      query = query.order("price", { ascending: false });
    } else if (params.sort === "newest") {
      query = query.order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const limit = params.per_page ? Number(params.per_page) : (params.featured || params.trending || params.new_arrival || params.best_seller || params.on_sale) ? 8 : 1000;
  query = query.limit(limit);

  const { data, error, count } = await query;
  if (error) {
    console.warn("[fetchProducts] error, using demo products:", error.message);
    const fallback = demoProducts.filter((p) => {
      if (params.featured) return p.is_featured;
      if (params.new_arrival) return true;
      if (params.best_seller) return p.is_featured;
      if (params.trending) return p.is_trending;
      if (params.on_sale) return Number(p.compare_at_price) > Number(p.price);
      return true;
    });
    return {
      data: fallback.slice(0, Number(params.per_page || 12)),
      meta: { total: fallback.length, per_page: Number(params.per_page || 12), current_page: 1, last_page: Math.ceil(fallback.length / Number(params.per_page || 12)) || 1 },
    };
  }

  let processed = data || [];

  if (isEmptyResponse(processed)) {
    processed = demoProducts.filter((p) => {
      if (params.category_id) return String(p.category_id) === String(params.category_id);
      if (params.featured) return p.is_featured;
      if (params.new_arrival) return true;
      if (params.best_seller) return p.is_featured;
      if (params.trending) return p.is_trending;
      if (params.on_sale) return Number(p.compare_at_price) > Number(p.price);
      return true;
    });
  }

  if (params.on_sale) {
    processed = processed.filter(
      (p) =>
        (p.compare_at_price != null && Number(p.compare_at_price) > Number(p.price)) ||
        (p.sale_price != null && Number(p.sale_price) > Number(p.price))
    );
  }

  if (params.featured || params.trending || params.new_arrival || params.best_seller) {
    return {
      data: processed.map(transformProduct),
      meta: {
        total: processed.length,
        per_page: processed.length,
        current_page: 1,
        last_page: 1,
      },
    };
  }

  const perPage = Number(params.per_page || 12);
  const total = count ?? processed.length;
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;
  const paginated = processed.slice(start, start + perPage);

  return {
    data: paginated.map(transformProduct),
    meta: {
      total,
      per_page: perPage,
      current_page: page,
      last_page: Math.ceil(total / perPage) || 1,
    },
  };
}
  if (params.availability) {
    const threshold = 5;
    if (params.availability === "in_stock") {
      query = query.gt("stock", threshold);
    } else if (params.availability === "low_stock") {
      query = query.lte("stock", threshold).gt("stock", 0);
    } else if (params.availability === "out_of_stock") {
      query = query.lte("stock", 0);
    }
  }

  if (params.featured) {
    query = query.eq("is_featured", true);
  }

  if (params.new_arrival) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    query = query.gte("created_at", thirtyDaysAgo);
  }

  if (params.best_seller) {
    query = query.eq("is_featured", true);
  }

  if (params.trending) {
    query = query.eq("is_featured", true);
  }

  if (params.search) {
    const term = `%${params.search}%`;
    query = query.or(`sku.ilike.${term},name_fr.ilike.${term},name_ar.ilike.${term}`);
  }

  if (params.sort) {
    if (params.sort === "price_asc") {
      query = query.order("price", { ascending: true });
    } else if (params.sort === "price_desc") {
      query = query.order("price", { ascending: false });
    } else if (params.sort === "newest") {
      query = query.order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const limit = params.per_page ? Number(params.per_page) : (params.featured || params.trending || params.new_arrival || params.best_seller || params.on_sale) ? 8 : 1000;
  query = query.limit(limit);

  const { data, error, count } = await query;
  if (error) {
    console.warn("[fetchProducts] error, using demo products:", error.message);
    const fallback = demoProducts.filter((p) => {
      if (params.featured) return p.is_featured;
      if (params.new_arrival) return true;
      if (params.best_seller) return p.is_featured;
      if (params.trending) return p.is_trending;
      if (params.on_sale) return Number(p.compare_at_price) > Number(p.price);
      return true;
    });
    return {
      data: fallback.slice(0, Number(params.per_page || 12)),
      meta: { total: fallback.length, per_page: Number(params.per_page || 12), current_page: 1, last_page: Math.ceil(fallback.length / Number(params.per_page || 12)) || 1 },
    };
  }

  let processed = data || [];

  if (isEmptyResponse(processed)) {
    processed = demoProducts.filter((p) => {
      if (params.category_id) return String(p.category_id) === String(params.category_id);
      if (params.featured) return p.is_featured;
      if (params.new_arrival) return true;
      if (params.best_seller) return p.is_featured;
      if (params.trending) return p.is_trending;
      if (params.on_sale) return Number(p.compare_at_price) > Number(p.price);
      return true;
    });
  }

  if (params.on_sale) {
    processed = processed.filter(
      (p) =>
        (p.compare_at_price != null && Number(p.compare_at_price) > Number(p.price)) ||
        (p.sale_price != null && Number(p.sale_price) > Number(p.price))
    );
  }

  if (params.featured || params.trending || params.new_arrival || params.best_seller) {
    return {
      data: processed.map(transformProduct),
      meta: {
        total: processed.length,
        per_page: processed.length,
        current_page: 1,
        last_page: 1,
      },
    };
  }

  const perPage = Number(params.per_page || 12);
  const total = count ?? processed.length;
  const page = Number(params.page || 1);
  const start = (page - 1) * perPage;
  const paginated = processed.slice(start, start + perPage);

  return {
    data: paginated.map(transformProduct),
    meta: {
      total,
      per_page: perPage,
      current_page: page,
      last_page: Math.ceil(total / perPage) || 1,
    },
  };
}

export async function fetchProductBySlug(slug) {
  const { data: product, error } = await supabase
    .from("products")
    .select(`
      id,slug,name_fr,name_ar,description_fr,description_ar,category_id,price,compare_at_price,sale_price,stock,stock_quantity,low_stock_threshold,sku,color,is_featured,is_trending,labels,created_at,view_count,
      category:categories(id,name_fr,name_ar,slug,parent_id),
      images:product_images(id,image_url,path,url,display_order,sort_order,is_primary)
    `)
    .eq("slug", slug)
    .eq("is_active", true)
    .order("sort_order", { foreignTable: "product_images", ascending: true })
    .maybeSingle();

  if (error) {
    console.warn("[fetchProductBySlug] error, using demo fallback:", error.message);
    const fallback = demoProducts.find((p) => p.slug === slug);
    if (!fallback) throw new Error("Product not found");
    return {
      product: fallback,
      related: demoProducts.filter((p) => p.id !== fallback.id).slice(0, 4),
      complete_your_look: demoProducts.filter((p) => p.id !== fallback.id).slice(0, 4),
    };
  }
  if (!product) {
    const fallback = demoProducts.find((p) => p.slug === slug);
    if (!fallback) throw new Error("Product not found");
    return {
      product: fallback,
      related: demoProducts.filter((p) => p.id !== fallback.id).slice(0, 4),
      complete_your_look: demoProducts.filter((p) => p.id !== fallback.id).slice(0, 4),
    };
  }

  // Increment view count (view_count may not exist — ignore errors)
  supabase
    .from("products")
    .update({ view_count: (Number(product.view_count) || 0) + 1 })
    .eq("id", product.id)
    .then(() => {});

  const { data: relatedData } = await supabase
    .from("products")
    .select("id,slug,name_fr,name_ar,description_fr,description_ar,category_id,price,compare_at_price,stock,stock_quantity,low_stock_threshold,sku,color,is_featured,is_trending,labels,images:product_images(id,image_url,path,url,display_order,sort_order,is_primary)")
    .eq("category_id", product.category_id)
    .eq("is_active", true)
    .neq("id", product.id)
    .limit(4);

  let topLevelSlug = product.category?.slug;
  if (product.category?.parent_id) {
    const { data: parentCat } = await supabase
      .from("categories")
      .select("slug")
      .eq("id", product.category.parent_id)
      .maybeSingle();
    if (parentCat) topLevelSlug = parentCat.slug;
  }

  const LOOK_PAIRINGS = {
    bijoux: ["sacs", "lunettes"],
    sacs: ["bijoux", "lunettes"],
    lunettes: ["bijoux", "sacs"],
    "valises-cabine": ["sacs", "lunettes"],
  };

  const pairedSlugs = LOOK_PAIRINGS[topLevelSlug] || [];
  let completeYourLook = [];

  if (pairedSlugs.length > 0) {
    const { data: pairedCats } = await supabase
      .from("categories")
      .select("id")
      .in("slug", pairedSlugs);

    if (pairedCats && pairedCats.length > 0) {
      const pairedIds = pairedCats.map((c) => c.id);
      // Try with parent_id filter — may fail gracefully if column missing
      const { data: childCats } = await supabase
        .from("categories")
        .select("id")
        .in("parent_id", pairedIds);

      const allCategoryIds = [...pairedIds, ...(childCats || []).map((c) => c.id)];

      const { data: lookData } = await supabase
        .from("products")
        .select("id,slug,name_fr,name_ar,description_fr,description_ar,category_id,price,compare_at_price,stock,stock_quantity,low_stock_threshold,sku,color,is_featured,is_trending,labels,images:product_images(id,image_url,path,url,display_order,sort_order,is_primary)")
        .in("category_id", allCategoryIds)
        .eq("is_active", true)
        .limit(8);

      if (lookData) completeYourLook = lookData;
    }
  }

  return {
    product: transformProduct(product),
    related: (relatedData || []).map(transformProduct),
    complete_your_look: completeYourLook.map(transformProduct),
  };
}
