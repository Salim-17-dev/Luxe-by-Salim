import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function TrendingBadge({ className = "" }) {
  const { t } = useTranslation("home");

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-400 to-rose-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm ${className}`}
    >
      <motion.span
        animate={{ scale: [1, 1.25, 1], rotate: [0, -6, 6, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="text-xs leading-none"
      >
        🔥
      </motion.span>
      {t("sections.trending")}
    </span>
  );
}
