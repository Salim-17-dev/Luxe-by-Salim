import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ProductGallery from "../components/product/ProductGallery";
import ProductCarouselSection from "../components/product/ProductCarouselSection";
import RecentlyViewed from "../components/product/RecentlyViewed";
import ProductLabelBadge from "../components/product/ProductLabelBadge";
import TrendingBadge from "../components/product/TrendingBadge";
import DeliveryEstimation from "../components/product/DeliveryEstimation";
import TrustBadges from "../components/product/TrustBadges";
import StickyAddToCart from "../components/product/StickyAddToCart";
import PriceTag from "../components/ui/PriceTag";
import QuantityStepper from "../components/ui/QuantityStepper";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { Seo } from "../hooks/useSeo";
import { fetchProductBySlug, fetchProducts } from "../services/supabase/products";
import { useCartStore } from "../features/cart/cartStore";
import { useFavoritesStore } from "../features/favorites/favoritesStore";
import { useRecentlyViewedStore } from "../features/recentlyViewed/recentlyViewedStore";
import { useToastStore } from "../components/ui/Toast";
import { useUiStore } from "../features/ui/uiStore";
import { buildProductInquiryLink } from "../services/whatsapp";
import { PRODUCT_COLORS } from "../lib/constants";

function resolveText(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value.fr || value.ar || Object.values(value)[0] || "";
  return String(value);
}

export default function ProductDetails() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation(["product", "common", "home"]);
  const [data, setData] = useState(null);
  const [trending, setTrending] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const isFavorite = useFavoritesStore((s) => (data ? s.isFavorite(data.product.id) : false));
  const showToast = useToastStore((s) => s.showToast);
  const openCart = useUiStore((s) => s.openCart);
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.addProduct);

  useEffect(() => {
    setIsLoading(true);
    setData(null);
    fetchProductBySlug(slug)
      .then((res) => {
        setData(res);
        setQuantity(1);
        setIsLoading(false);
        addRecentlyViewed(res.product);
      })
      .catch(() => {
        setIsLoading(false);
      });
    fetchProducts({ featured: true, per_page: 8 }).then((res) => setTrending(res.data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, i18n.language]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }

  if (!data) {
    return <p className="py-24 text-center text-ink/60">{t("notFound")}</p>;
  }

  const { product, related, complete_your_look: completeYourLook } = data;
  const isLowStock = !product.is_out_of_stock && product.is_low_stock;

  function handleAddToCart() {
    addItem(product, quantity);
    showToast(t("addedToCart"));
    openCart();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 lg:px-8 md:pb-10">
      <Seo title={resolveText(product.name)} description={resolveText(product.description).slice(0, 150)} />

      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} />

        <div>
          <Link to={`/?categorie=${product.category_id}`} className="text-sm text-violet-dark hover:underline">
            {resolveText(product.category?.name)}
          </Link>

          {(product.is_trending || product.labels?.length > 0) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.is_trending && <TrendingBadge />}
              {product.labels?.map((label) => (
                <ProductLabelBadge key={label} label={label} />
              ))}
            </div>
          )}

          <h1 className="mb-3 mt-2 font-display text-3xl font-semibold text-ink">{resolveText(product.name)}</h1>
          <PriceTag price={product.price} compareAtPrice={product.compare_at_price} size="lg" />

          <p className="my-6 leading-relaxed text-ink/70">{resolveText(product.description)}</p>

          {product.color && PRODUCT_COLORS[product.color] && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm font-medium text-ink">{t("color")}</span>
              <span
                className="h-6 w-6 rounded-full border border-gray-mid"
                style={{ backgroundColor: PRODUCT_COLORS[product.color] }}
                title={t(`shop:colors.${product.color}`)}
              />
            </div>
          )}

          {product.sku && (
            <p className="mb-4 text-sm text-ink/50">
              {t("sku")}: {product.sku}
            </p>
          )}

          <p className="mb-4 text-sm font-medium">
            {product.is_out_of_stock ? (
              <span className="text-red-600">{t("outOfStock")}</span>
            ) : (
              <span className="text-violet-dark">{t("inStock")}</span>
            )}
          </p>

          {isLowStock && (
            <p className="mb-4 animate-pulse rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 w-fit">
              {t("lowStockWarning", { count: product.stock_quantity })}
            </p>
          )}

          <div className="mb-6 flex items-center gap-4">
            <span className="text-sm font-medium text-ink">{t("quantity")}</span>
            <QuantityStepper value={quantity} onChange={setQuantity} max={product.stock_quantity || 1} />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="flex-1"
              disabled={product.is_out_of_stock}
              onClick={handleAddToCart}
            >
              {t("common:actions.addToCart")}
            </Button>
            <Button
              as="a"
              href={buildProductInquiryLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="lg"
              className="flex-1"
            >
              {t("whatsappInquiry")}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(product)}
            className={`mt-4 flex items-center gap-2 text-sm font-medium transition-colors duration-300 ${
              isFavorite ? "text-red-500 hover:text-red-600" : "text-[#D4AF37] hover:text-red-500"
            }`}
          >
            {t(isFavorite ? "favoriteRemove" : "favoriteAdd")}
          </button>

          <DeliveryEstimation />
          <TrustBadges />
        </div>
      </div>

      <ProductCarouselSection title={t("completeLook")} products={completeYourLook} />
      <ProductCarouselSection title={t("related")} products={related} />
      <ProductCarouselSection
        title={t("home:sections.trending")}
        products={trending.filter((p) => p.id !== product.id)}
      />
      <RecentlyViewed excludeId={product.id} />

      <StickyAddToCart product={product} onAddToCart={handleAddToCart} />
    </div>
  );
}
