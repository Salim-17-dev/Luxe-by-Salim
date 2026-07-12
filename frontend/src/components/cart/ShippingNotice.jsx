import { useTranslation } from "react-i18next";
import { formatCurrency } from "../../lib/formatCurrency";

export default function ShippingNotice({ subtotal, threshold }) {
  const { t } = useTranslation("cart");

  if (!threshold) return null;

  const reached = subtotal >= threshold;
  const pct = Math.min((subtotal / threshold) * 100, 100);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        {reached ? (
          <span className="font-semibold text-violet-dark">🎉 {t("summary.freeShipping")}</span>
        ) : (
          <span className="text-ink/70">
            {t("summary.freeShippingNotice", { amount: formatCurrency(threshold - subtotal) })}
          </span>
        )}
        <span className="text-muted">{formatCurrency(threshold)}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/60">
        <div
          className="h-full rounded-full transition-all duration-500 gradient-violet"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
