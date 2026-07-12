import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ProductGrid from "../components/product/ProductGrid";
import { Seo } from "../hooks/useSeo";
import { fetchProducts } from "../services/supabase/products";

export default function NewArrivals() {
  const { t, i18n } = useTranslation("home");
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    fetchProducts({ new_arrival: 1, sort: "newest", per_page: 24 })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.data);
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [i18n.language]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title={t("sections.newArrivals")} />
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-wide text-ink sm:text-4xl">
          {t("sections.newArrivals")}
        </h1>
        <div className="mx-auto mt-3 h-px w-16 bg-violet" />
      </div>

      <ProductGrid products={products} isLoading={isLoading} />
    </div>
  );
}
