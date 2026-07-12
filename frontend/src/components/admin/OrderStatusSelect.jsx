import { useTranslation } from "react-i18next";
import { ORDER_STATUSES } from "../../lib/constants";

export default function OrderStatusSelect({ value, onChange }) {
  const { t } = useTranslation("admin");

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-gray-mid bg-white px-3 py-2 text-sm text-ink focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 dark:bg-gray-800 dark:border-white/20 dark:text-gray-100"
    >
      {ORDER_STATUSES.map((status) => (
        <option key={status} value={status}>
          {t(`orders.statusValues.${status}`)}
        </option>
      ))}
    </select>
  );
}
