import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ProductGrid from "../components/product/ProductGrid";
import { Seo } from "../hooks/useSeo";
import { fetchProducts } from "../services/supabase/products";
import { fetchActivePromotions } from "../services/supabase/promoCodes";

export default function Promotions() {
  const { t, i18n } = useTranslation("home");
  const [products, setProducts] = useState([]);
  const [codes, setCodes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    Promise.all([
      fetchProducts({ on_sale: 1, sort: "newest", per_page: 24 }),
      fetchActivePromotions(),
    ])
      .then(([productsRes, codesRes]) => {
        if (cancelled) return;
        setProducts(productsRes.data);
        setCodes(codesRes);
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
      <Seo title={t("promotions.title")} description={t("promotions.subtitle")} />

      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-wide text-ink sm:text-4xl">
          {t("promotions.title")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-ink/70">{t("promotions.subtitle")}</p>
        <div className="mx-auto mt-3 h-px w-16 bg-violet" />
      </div>

      {codes.length > 0 && (
        <div className="mb-10">
          <h2 className="mb-4 text-center font-medium text-ink/80">{t("promotions.activeCodesTitle")}</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {codes.map((promo) => (
              <div
                key={promo.code}
                className="flex items-center gap-3 rounded-2xl border border-violet/40 bg-gradient-to-r from-blush to-lavender px-6 py-4 shadow-sm"
              >
                <span className="rounded-lg border-2 border-dashed border-violet px-3 py-1.5 font-display text-lg font-semibold tracking-wide text-violet-dark">
                  {promo.code}
                </span>
                <div className="text-sm text-ink/80">
                  <p className="font-medium text-ink">
                    {promo.type === "percentage"
                      ? t("promotions.percentageOff", { value: Number(promo.value) })
                      : t("promotions.amountOff", { value: Number(promo.value) })}
                  </p>
                  <p>{t("promotions.useAtCheckout")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ProductGrid products={products} isLoading={isLoading} />
    </div>
  );
}
