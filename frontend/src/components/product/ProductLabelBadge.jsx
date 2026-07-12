import { useTranslation } from "react-i18next";
import { PRODUCT_LABEL_STYLES } from "../../lib/constants";

export default function ProductLabelBadge({ label, className = "" }) {
  const { t } = useTranslation("product");

  const style = PRODUCT_LABEL_STYLES[label];
  if (!style) return null;

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide shadow-sm ${style} ${className}`}
    >
      {t(`labels.${label}`)}
    </span>
  );
}
