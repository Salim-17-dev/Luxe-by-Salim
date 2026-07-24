import { useState, memo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import PriceTag from "../ui/PriceTag";
import ProductLabelBadge from "./ProductLabelBadge";
import TrendingBadge from "./TrendingBadge";
import { useFavoritesStore } from "../../features/favorites/favoritesStore";
import { useCartStore } from "../../features/cart/cartStore";
import { useToastStore } from "../ui/Toast";
import { useUiStore } from "../../features/ui/uiStore";
import QuickViewModal from "./QuickViewModal";

function resolveText(value) {
  if (!value) return "";
  // If value is a JSON string (stored as text in DB), try parsing
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object") return parsed.fr || parsed.ar || Object.values(parsed)[0] || "";
      } catch (e) {
        // fall through to return raw string
      }
    }
    return value;
  }
  if (typeof value === "object") return value.fr || value.ar || Object.values(value)[0] || "";
  return String(value);
}

function ProductCardComponent({ product }) {
  const { t } = useTranslation(["product", "shop", "common"]);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const isFavorite = useFavoritesStore((s) => s.isFavorite(product.id));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useToastStore((s) => s.showToast);
  const openCart = useUiStore((s) => s.openCart);

  const discountPercent =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(100 - (product.price / product.compare_at_price) * 100)
      : null;

  function handleAddToCart(e) {
    e.preventDefault();
    addItem(product, 1);
    showToast(t("product:addedToCart"));
    openCart();
  }

  return (
    <>
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_2px_16px_rgba(17,24,39,0.06)] transition-shadow duration-300 hover:shadow-[0_24px_48px_-12px_rgba(212,175,55,0.22)]"
      >
        <Link to={`/produit/${product.slug}`} className="flex h-full flex-col">
          <div className="relative aspect-[4/5] overflow-hidden bg-gray-light">
            {product.primary_image && (
              <img
                src={product.primary_image}
                alt={resolveText(product.name)}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="absolute top-3 start-3 flex flex-col gap-1.5">
              {product.is_trending && <TrendingBadge />}
              {discountPercent && (
                <span className="gradient-violet rounded-full px-3 py-1 text-xs font-semibold text-black shadow-[0_4px_12px_rgba(212,175,55,0.35)]">
                  -{discountPercent}%
                </span>
              )}
              {product.is_out_of_stock && (
                <span className="rounded-full bg-ink/85 px-3 py-1 text-xs font-medium text-white">
                  {t("shop:outOfStock")}
                </span>
              )}
              {!product.is_out_of_stock && product.is_low_stock && (
                <span className="rounded-full bg-[#D4AF37]/20 px-3 py-1 text-xs font-medium text-[#8a6e1a]">
                  {t("shop:lowStock")}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                toggleFavorite(product);
              }}
              onMouseEnter={(e) => {
                const svg = e.currentTarget.querySelector("svg");
                if (svg) { svg.style.stroke = "#EF4444"; svg.style.fill = isFavorite ? "#EF4444" : "none"; }
              }}
              onMouseLeave={(e) => {
                const svg = e.currentTarget.querySelector("svg");
                if (svg) { svg.style.stroke = isFavorite ? "#EF4444" : "#D4AF37"; svg.style.fill = isFavorite ? "#EF4444" : "none"; }
              }}
              className="absolute top-3 end-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur transition-transform duration-200 hover:scale-110"
              aria-label={t(isFavorite ? "product:favoriteRemove" : "product:favoriteAdd")}
            >
              <HeartIcon filled={isFavorite} />
            </button>

            <div className="absolute inset-x-0 bottom-4 flex translate-y-0 items-center justify-center gap-3 opacity-100 transition-all duration-300 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setQuickViewOpen(true);
                }}
                title={t("product:quickView")}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-ink shadow-lg backdrop-blur transition-colors hover:bg-[#D4AF37] hover:text-black"
              >
                <EyeIcon />
              </button>
              {!product.is_out_of_stock && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  title={t("common:actions.addToCart")}
                  className="flex h-11 w-11 items-center justify-center rounded-full gradient-violet text-white shadow-lg transition-transform hover:scale-105"
                >
                  <BagIcon />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4">
            {product.labels?.length > 0 && (
              <div className="mb-1.5 flex flex-wrap gap-1">
                {product.labels.map((label) => (
                  <ProductLabelBadge key={label} label={label} />
                ))}
              </div>
            )}
            <h3 className="mb-1 truncate font-medium text-ink">{resolveText(product.name)}</h3>
            <PriceTag price={product.price} compareAtPrice={product.compare_at_price} />
          </div>
        </Link>
      </motion.div>

      <QuickViewModal product={product} isOpen={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
    </>
  );
}

const ProductCard = memo(ProductCardComponent);
export default ProductCard;

function HeartIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "#EF4444" : "none"}
      stroke={filled ? "#EF4444" : "#D4AF37"}
      strokeWidth="1.8"
      className="h-5 w-5"
      style={{ transition: "stroke 250ms ease, fill 250ms ease" }}
    >
      <path d="M12 21s-7.5-4.7-10-9.3C.5 8 2 4 6 4c2.2 0 3.6 1.2 4.5 2.4C11.4 5.2 12.8 4 15 4c4 0 5.5 4 4 7.7C19.5 16.3 12 21 12 21Z" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
