import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useFavoritesStore = create(
  persist(
    (set, get) => ({
      products: [],

      toggleFavorite: (product) =>
        set((state) => {
          const exists = state.products.some((p) => p.id === product.id);
          return {
            products: exists
              ? state.products.filter((p) => p.id !== product.id)
              : [...state.products, product],
          };
        }),

      isFavorite: (productId) => get().products.some((p) => p.id === productId),

      removeFavorite: (productId) =>
        set((state) => ({ products: state.products.filter((p) => p.id !== productId) })),

      clearFavorites: () => set({ products: [] }),
    }),
    { name: "bellacheck-favorites" }
  )
);
