import { useTranslation } from "react-i18next";
import { Seo } from "../hooks/useSeo";
import ProductGrid from "../components/product/ProductGrid";
import { useFavoritesStore } from "../features/favorites/favoritesStore";

export default function Favorites() {
  const { t } = useTranslation("common");
  const products = useFavoritesStore((s) => s.products);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title={t("nav.favorites")} />
      <h1 className="mb-6 font-display text-3xl font-semibold text-ink">{t("nav.favorites")}</h1>
      <ProductGrid products={products} isLoading={false} />
    </div>
  );
}
