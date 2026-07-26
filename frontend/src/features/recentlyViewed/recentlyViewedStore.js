import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_ITEMS = 8;

export const useRecentlyViewedStore = create(
  persist(
    (set) => ({
      products: [],

      addProduct: (product) =>
        set((state) => {
          const withoutCurrent = state.products.filter((p) => p.id !== product.id);
          return { products: [product, ...withoutCurrent].slice(0, MAX_ITEMS) };
        }),
    }),
    { name: "bellacheck-recently-viewed" }
  )
);
