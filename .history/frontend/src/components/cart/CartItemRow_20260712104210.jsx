import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PriceTag from "../ui/PriceTag";
import QuantityStepper from "../ui/QuantityStepper";
import { useCartStore } from "../../features/cart/cartStore";

function resolveText(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value.fr || value.ar || Object.values(value)[0] || "";
  return String(value);
}

export default function CartItemRow({ item }) {
  const { t } = useTranslation("cart");
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div className="flex items-center gap-4 border-b border-gray-light py-4 last:border-0">
      <Link to={`/produit/${item.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-light">
        {item.image && <img src={item.image} alt={resolveText(item.name)} className="h-full w-full object-cover" />}
      </Link>

      <div className="min-w-0 flex-1">
        <Link to={`/produit/${item.slug}`} className="block truncate font-medium text-ink hover:text-violet">
          {resolveText(item.name)}
        </Link>
        <div className="mt-1">
          <PriceTag price={item.price} />
        </div>
      </div>

      <QuantityStepper value={item.quantity} onChange={(qty) => updateQuantity(item.productId, qty)} />

      <button
        type="button"
        onClick={() => removeItem(item.productId)}
        className="ms-2 text-sm text-red-600 hover:underline"
      >
        {t("remove")}
      </button>
    </div>
  );
}
