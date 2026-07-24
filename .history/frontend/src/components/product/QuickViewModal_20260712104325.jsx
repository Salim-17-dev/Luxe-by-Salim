import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Modal from "../ui/Modal";
import PriceTag from "../ui/PriceTag";
import QuantityStepper from "../ui/QuantityStepper";
import Button from "../ui/Button";
import { useCartStore } from "../../features/cart/cartStore";
import { useToastStore } from "../ui/Toast";
import { useUiStore } from "../../features/ui/uiStore";

function resolveText(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value.fr || value.ar || Object.values(value)[0] || "";
  return String(value);
}

export default function QuickViewModal({ product, isOpen, onClose }) {
  const { t } = useTranslation(["product", "common"]);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useToastStore((s) => s.showToast);
  const openCart = useUiStore((s) => s.openCart);

  if (!product) return null;

  function handleAddToCart() {
    addItem(product, quantity);
    showToast(t("addedToCart"));
    onClose();
    openCart();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl">
      <button
        type="button"
        onClick={onClose}
        className="absolute end-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-colors hover:bg-violet hover:text-white"
        aria-label={t("common:actions.close")}
      >
        ✕
      </button>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-[18px] bg-gray-light">
          {product.primary_image && (
            <img src={product.primary_image} alt={resolveText(product.name)} className="h-full w-full object-cover" />
          )}
        </div>

        <div className="flex flex-col">
          <h3 className="mb-2 font-display text-2xl font-semibold text-ink">{resolveText(product.name)}</h3>
          <PriceTag price={product.price} compareAtPrice={product.compare_at_price} size="lg" />

          {product.description && (
            <div className="mt-4">
              <h4 className="mb-2 font-medium text-ink">{t("description")}</h4>
              <p className="my-4 line-clamp-4 text-sm leading-relaxed text-ink/70">{resolveText(product.description)}</p>
            </div>
          )}

          <div className="mb-5 mt-auto">
            <div className="mb-4 flex items-center gap-4">
              <span className="text-sm font-medium text-ink">{t("quantity")}</span>
              <QuantityStepper value={quantity} onChange={setQuantity} max={product.stock_quantity || 1} />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                size="lg"
                className="flex-1"
                disabled={product.is_out_of_stock}
                onClick={handleAddToCart}
              >
                {t("common:actions.addToCart")}
              </Button>
              <Button as={Link} to={`/produit/${product.slug}`} variant="secondary" size="lg" onClick={onClose}>
                {t("common:actions.viewProduct")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
