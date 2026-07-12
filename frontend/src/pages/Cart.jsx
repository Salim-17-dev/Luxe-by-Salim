import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Seo } from "../hooks/useSeo";
import CartItemRow from "../components/cart/CartItemRow";
import CartSummary from "../components/cart/CartSummary";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { useCartStore } from "../features/cart/cartStore";
import { fetchSettings } from "../services/supabase/settings";
import { validatePromoCode } from "../services/supabase/promoCodes";

export default function Cart() {
  const { t } = useTranslation(["cart", "common"]);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const setPromoCode = useCartStore((s) => s.setPromoCode);
  const [settings, setSettings] = useState({ flat_shipping_rate: 30, free_shipping_threshold: 500 });
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState(false);

  useEffect(() => {
    fetchSettings().then(setSettings);
  }, []);

  const threshold = Number(settings.free_shipping_threshold || 0);
  const flatRate = Number(settings.flat_shipping_rate || 0);
  const shippingFee = items.length === 0 ? 0 : subtotal >= threshold ? 0 : flatRate;
  const discountAmount = promo?.discount_amount || 0;
  const total = Math.max(subtotal - discountAmount + shippingFee, 0);

  async function handleApplyPromo(code) {
    if (!code) return;
    try {
      const result = await validatePromoCode(code, subtotal);
      setPromo(result);
      setPromoCode(result.code);
      setPromoError(false);
    } catch {
      setPromo(null);
      setPromoCode(null);
      setPromoError(true);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Seo title={t("title")} />
        <EmptyState
          title={t("empty")}
          action={
            <Button as={Link} to="/">
              {t("common:actions.backToShop")}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Seo title={t("title")} />
      <h1 className="mb-6 font-display text-3xl font-semibold text-ink">{t("title")}</h1>

      <div className="grid gap-8 md:grid-cols-[1fr_360px]">
        <div className="rounded-2xl bg-cream p-2 shadow-[0_4px_20px_rgba(0,0,0,0.06)] sm:p-5">
          {items.map((item) => (
            <CartItemRow key={item.productId} item={item} />
          ))}
        </div>

        <CartSummary
          subtotal={subtotal}
          shippingFee={shippingFee}
          discountAmount={discountAmount}
          total={total}
          freeShippingThreshold={threshold}
          onApplyPromo={handleApplyPromo}
          promoError={promoError}
          promoApplied={!!promo}
          checkoutAction={
            <Button as={Link} to="/commande" size="lg" className="w-full">
              {t("summary.checkout")}
            </Button>
          }
        />
      </div>
    </div>
  );
}
