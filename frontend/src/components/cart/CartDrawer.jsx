import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { isRtl } from "../../i18n";
import { useCartStore } from "../../features/cart/cartStore";
import { useUiStore } from "../../features/ui/uiStore";
import { useShippingSettings } from "../../hooks/useShippingSettings";
import CartItemRow from "./CartItemRow";
import ShippingNotice from "./ShippingNotice";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import PriceTag from "../ui/PriceTag";
import { formatCurrency } from "../../lib/formatCurrency";

export default function CartDrawer() {
  const { t, i18n } = useTranslation(["cart", "common"]);
  const slideX = isRtl(i18n.language) ? "-100%" : "100%";
  const isOpen = useUiStore((s) => s.isCartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const { flatRate, freeShippingThreshold } = useShippingSettings();

  const shippingFee = items.length === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : flatRate;
  const total = subtotal + shippingFee;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col rounded-s-[24px] bg-white shadow-2xl"
            initial={{ x: slideX }}
            animate={{ x: 0 }}
            exit={{ x: slideX }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            style={{ direction: "inherit" }}
          >
            <div className="flex items-center justify-between border-b border-gray-mid/40 px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-ink">{t("title")}</h2>
              <button
                type="button"
                onClick={closeCart}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-gray-light"
                aria-label={t("common:actions.close")}
              >
                ✕
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 items-center justify-center px-5">
                <EmptyState
                  title={t("empty")}
                  action={
                    <Button as={Link} to="/" onClick={closeCart}>
                      {t("common:actions.backToShop")}
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5">
                  {items.map((item) => (
                    <CartItemRow key={item.productId} item={item} />
                  ))}
                </div>

                <div className="p-5">
                  <div className="rounded-[20px] bg-gradient-to-br from-lavender to-blush p-5">
                    <div className="mb-3">
                      <ShippingNotice subtotal={subtotal} threshold={freeShippingThreshold} />
                    </div>

                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm text-ink/70">{t("summary.shipping")}</span>
                      <span className="text-sm text-ink">
                        {shippingFee > 0 ? formatCurrency(shippingFee) : t("summary.freeShipping")}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between border-t border-white/60 pt-3">
                      <span className="font-medium text-ink">{t("summary.total")}</span>
                      <PriceTag price={total} size="lg" />
                    </div>
                  </div>

                  <Button as={Link} to="/panier" size="lg" className="mt-4 w-full" onClick={closeCart}>
                    {t("viewCart")}
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
