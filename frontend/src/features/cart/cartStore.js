import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      promoCode: null,

      setPromoCode: (code) => set({ promoCode: code }),

      addItem: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((item) => item.productId === product.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.productId === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          const name = product.name_fr || product.name_ar || (typeof product.name === "object" ? product.name?.fr || product.name?.ar || "" : product.name || "");
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                name,
                price: product.price,
                image: product.primary_image || product.images?.[0]?.path || null,
                quantity,
              },
            ],
          };
        }),

      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.productId !== productId)
              : state.items.map((item) =>
                  item.productId === productId ? { ...item, quantity } : item
                ),
        })),

      clearCart: () => set({ items: [], promoCode: null }),

      subtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),

      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: "bellacheck-cart" }
  )
);
