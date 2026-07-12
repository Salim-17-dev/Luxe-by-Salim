import { useState } from "react";
import { useTranslation } from "react-i18next";
import PriceTag from "../ui/PriceTag";
import Button from "../ui/Button";
import ShippingNotice from "./ShippingNotice";
import { formatCurrency } from "../../lib/formatCurrency";

export default function CartSummary({
  subtotal,
  shippingFee,
  discountAmount = 0,
  total,
  freeShippingThreshold,
  promoCode,
  onApplyPromo,
  promoError,
  promoApplied,
  checkoutAction,
}) {
  const { t } = useTranslation("cart");
  const [code, setCode] = useState("");

  return (
    <div className="rounded-2xl bg-blush/50 p-6">
      <h3 className="mb-4 font-medium text-ink">{t("summary.title")}</h3>

      <div className="mb-4 space-y-2 text-sm">
        <Row label={t("summary.subtotal")} value={formatCurrency(subtotal)} />
        <Row label={t("summary.shipping")} value={shippingFee > 0 ? formatCurrency(shippingFee) : t("summary.freeShipping")} />
        {discountAmount > 0 && <Row label={t("summary.discount")} value={`-${formatCurrency(discountAmount)}`} />}
      </div>

      <div className="mb-4 border-t border-gray-mid/50 pt-3">
        <ShippingNotice subtotal={subtotal} threshold={freeShippingThreshold} />
      </div>

      {onApplyPromo && (
        <div className="mb-4">
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t("promo.placeholder")}
              className="w-full min-w-0 rounded-xl border border-gray-mid bg-cream px-3 py-2 text-sm focus:border-violet focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onApplyPromo(code)}
              className="shrink-0 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-black"
            >
              {t("promo.apply")}
            </button>
          </div>
          {promoError && <p className="mt-1 text-xs text-red-600">{t("promo.invalid")}</p>}
          {promoApplied && <p className="mt-1 text-xs text-violet-dark">{t("promo.applied")}</p>}
        </div>
      )}

      <div className="mb-5 flex items-baseline justify-between border-t border-gray-mid/50 pt-4">
        <span className="font-medium text-ink">{t("summary.total")}</span>
        <PriceTag price={total} size="lg" />
      </div>

      {checkoutAction}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-ink/80">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
