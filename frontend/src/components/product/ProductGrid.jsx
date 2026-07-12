import ProductCard from "./ProductCard";
import EmptyState from "../ui/EmptyState";
import Spinner from "../ui/Spinner";
import { useTranslation } from "react-i18next";

export default function ProductGrid({ products, isLoading }) {
  const { t } = useTranslation("shop");

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!products?.length) {
    return <EmptyState title={t("results.empty")} />;
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:gap-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
