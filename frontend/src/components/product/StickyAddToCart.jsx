import { useTranslation } from "react-i18next";
import PriceTag from "../ui/PriceTag";
import Button from "../ui/Button";
import { getProductName } from "../../lib/localizationHelpers";

export default function StickyAddToCart({ product, onAddToCart }) {
  const { t, i18n } = useTranslation(["product", "common"]);

  return (
    <div className="glass-panel fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-white/40 px-4 py-3 shadow-[0_-8px_24px_rgba(17,24,39,0.08)] md:hidden">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-ink/70">{getProductName(product, i18n.language)}</p>
        <PriceTag price={product.price} compareAtPrice={product.compare_at_price} />
      </div>
      <Button size="md" disabled={product.is_out_of_stock} onClick={onAddToCart} className="shrink-0">
        {t("common:actions.addToCart")}
      </Button>
    </div>
  );
}
