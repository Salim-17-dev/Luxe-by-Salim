import { formatCurrency } from "../../lib/formatCurrency";

export default function PriceTag({ price, compareAtPrice, size = "md" }) {
  const sizeClass = size === "lg" ? "text-xl" : "text-base";

  return (
    <div className="flex items-baseline gap-2 rtl:flex-row-reverse rtl:justify-end">
      <span className={`font-semibold text-ink ${sizeClass}`}>{formatCurrency(price)}</span>
      {compareAtPrice > price && (
        <span className="text-sm text-gray-400 line-through">{formatCurrency(compareAtPrice)}</span>
      )}
    </div>
  );
}
