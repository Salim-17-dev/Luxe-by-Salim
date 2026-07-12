import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { isRtl } from "../../i18n";

export default function FilterDrawer({ isOpen, onClose, children }) {
  const { t, i18n } = useTranslation(["shop", "common"]);
  const slideX = isRtl(i18n.language) ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 start-0 z-50 w-full max-w-sm overflow-y-auto rounded-e-[24px] bg-white p-5 shadow-2xl md:hidden"
            initial={{ x: slideX }}
            animate={{ x: 0 }}
            exit={{ x: slideX }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">{t("filters.filterProducts")}</h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-gray-light"
                aria-label={t("common:actions.close")}
              >
                ✕
              </button>
            </div>
            {children}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
