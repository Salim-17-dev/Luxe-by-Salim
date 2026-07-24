import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ProductGrid from "../components/product/ProductGrid";
import StickyFilterBar from "../components/product/StickyFilterBar";
import RecentlyViewed from "../components/product/RecentlyViewed";
import ProductCarouselSection from "../components/product/ProductCarouselSection";
import InstagramGallery from "../components/home/InstagramGallery";
import { Seo } from "../hooks/useSeo";
import { fetchCategories } from "../services/supabase/categories";
import { fetchProducts } from "../services/supabase/products";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

export default function Shop() {
  const { t, i18n } = useTranslation(["shop", "home"]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get("recherche") || "");
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  const [collections, setCollections] = useState({ featured: [], trending: [], newArrivals: [], bestSellers: [] });

  const filters = useMemo(
    () => ({
      category_id: searchParams.get("categorie") || null,
      min_price: searchParams.get("prix_min") || null,
      max_price: searchParams.get("prix_max") || null,
      color: searchParams.get("couleur") || null,
      availability: searchParams.get("disponibilite") || null,
    }),
    [searchParams]
  );

  const sort = searchParams.get("tri") || "newest";

  const updateParams = useCallback(
    (next) => {
      const params = new URLSearchParams(searchParams);
      Object.entries(next).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      setSearchParams(params);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    // Only fetch categories once on mount
    fetchCategories().then((res) => setCategories(res.data));
  }, []);

  const hasActiveFilters = Boolean(
    filters.category_id || filters.min_price || filters.max_price || filters.color || filters.availability || searchParams.get("recherche")
  );

  useEffect(() => {
    if (hasActiveFilters) return;
    Promise.all([
      fetchProducts({ featured: true, per_page: 8 }),
      fetchProducts({ trending: true, per_page: 8 }),
      fetchProducts({ new_arrival: true, per_page: 8 }),
      fetchProducts({ best_seller: true, per_page: 8 }),
    ]).then(([featured, trending, newArrivals, bestSellers]) => {
      setCollections({ featured: featured.data, trending: trending.data, newArrivals: newArrivals.data, bestSellers: bestSellers.data });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasActiveFilters, i18n.language]);

  useEffect(() => {
    updateParams({ recherche: debouncedSearch || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchProducts({
      category_id: filters.category_id,
      min_price: filters.min_price,
      max_price: filters.max_price,
      color: filters.color,
      availability: filters.availability,
      search: searchParams.get("recherche") || null,
      sort,
      per_page: 20,
    })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.data);
        setMeta(res.meta);
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, [filters, sort, searchParams, i18n.language]);

  function handleFilterChange(next) {
    updateParams({
      categorie: next.category_id,
      prix_min: next.min_price,
      prix_max: next.max_price,
      couleur: next.color,
      disponibilite: next.availability,
    });
  }

  function handleReset() {
    setSearchInput("");
    updateParams({ categorie: null, prix_min: null, prix_max: null, couleur: null, disponibilite: null, recherche: null, tri: null });
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Seo title={t("title")} />

        <div className="pt-8 pb-4 text-center">
          <h1 className="font-display text-3xl font-semibold tracking-wide text-ink sm:text-4xl">{t("title")}</h1>
          <div className="mx-auto mt-3 h-px w-16 bg-violet" />
        </div>

        <StickyFilterBar
          categories={categories}
          filters={filters}
          sort={sort}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          onFilterChange={handleFilterChange}
          onSortChange={(val) => updateParams({ tri: val })}
          onReset={handleReset}
          hasActiveFilters={hasActiveFilters}
          totalResults={meta?.total ?? null}
        />

        <div className="pt-6 pb-10">
          {meta && (
            <p className="mb-5 hidden text-sm text-muted md:block">
              {t("results.count", { count: meta.total })}
            </p>
          )}

          {!hasActiveFilters && (
            <>
              <ProductCarouselSection title={t("home:sections.featured")} products={collections.featured} />
              <ProductCarouselSection title={t("home:sections.trending")} products={collections.trending} />
              <ProductCarouselSection title={t("home:sections.newArrivals")} products={collections.newArrivals} />
              <ProductCarouselSection title={t("home:sections.bestSellers")} products={collections.bestSellers} />
              <div className="my-8 h-px bg-gradient-to-r from-transparent via-gray-mid to-transparent" />
              <h2 className="mb-6 font-display text-2xl font-semibold text-ink">{t("allProducts")}</h2>
            </>
          )}

          <ProductGrid products={products} isLoading={isLoading} />
        </div>

        <RecentlyViewed />
      </div>

      {!hasActiveFilters && <InstagramGallery />}
    </>
  );
}
