import { useTranslation } from "react-i18next";
import ProductCard from "./ProductCard";
import { useRecentlyViewedStore } from "../../features/recentlyViewed/recentlyViewedStore";

export default function RecentlyViewed({ excludeId }) {
  const { t } = useTranslation("product");
  const allProducts = useRecentlyViewedStore((s) => s.products);
  const products = excludeId ? allProducts.filter((p) => p.id !== excludeId) : allProducts;

  if (!products.length) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-6 font-display text-2xl font-semibold text-ink">{t("recentlyViewed")}</h2>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
