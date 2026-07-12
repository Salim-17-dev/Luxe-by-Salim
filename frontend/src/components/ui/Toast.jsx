import { create } from "zustand";
import { AnimatePresence, motion } from "framer-motion";

export const useToastStore = create((set) => ({
  toasts: [],
  showToast: (message) =>
    set((state) => {
      const id = Date.now();
      setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, 2500);
      return { toasts: [...state.toasts, { id, message }] };
    }),
}));

export default function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <div className="fixed bottom-24 inset-x-0 z-[100] flex flex-col items-center gap-2 pointer-events-none md:bottom-6">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="rounded-xl bg-ink px-5 py-3 text-sm text-cream shadow-lg"
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
