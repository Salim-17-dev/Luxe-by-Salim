import { AnimatePresence, motion } from "framer-motion";
import Button from "./Button";

export default function Modal({ isOpen, onClose, children, className = "", title, actions }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm dark:bg-ink/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-[24px] bg-white p-6 shadow-[0_24px_60px_-12px_rgba(124, 58, 237,0.25)] dark:bg-gray-900 dark:border dark:border-white/10 ${className}`}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <h2 className="mb-4 font-display text-xl font-semibold text-ink dark:text-gray-100">
                {title}
              </h2>
            )}
            <div className={title ? "mb-6" : ""}>
              {children}
            </div>
            {actions && (
              <div className="flex gap-3 justify-end border-t border-gray-light pt-6 dark:border-white/10">
                {actions.map((action, idx) => (
                  <Button
                    key={idx}
                    onClick={action.onClick}
                    variant={action.variant}
                    isLoading={action.isLoading}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
