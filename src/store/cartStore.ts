import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AxiosError } from "axios";
import { cartApi } from "@/api/cartApi";
import type { CartItem, AppliedCoupon, CartTotals } from "@/types/cart";

interface CartStore {
  // State
  items: CartItem[];
  appliedCoupon: AppliedCoupon | null;
  totals: CartTotals | null;
  loading: boolean;

  // Actions
  fetchCart: () => Promise<void>;
  fetchTotals: () => Promise<void>;
  addToCart: (bookId: string, quantity?: number) => Promise<void>;
  removeFromCart: (bookId: string) => Promise<void>;
  updateQuantity: (bookId: string, quantity: number) => Promise<void>;
  toggleSelection: (bookId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;

  // Getters
  getTotalItems: () => number;
  getSelectedItems: () => CartItem[];
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCoupon: null,
      totals: null,
      loading: false,

      // Fetch cart from API
      fetchCart: async () => {
        try {
          set({ loading: true });
          const response = await cartApi.get();
          set({
            items: response.items,
            appliedCoupon: response.appliedCoupon || null,
            loading: false,
          });
        } catch (error) {
          console.error("Error fetching cart:", error);
          // If cart not found (404), set empty cart
          const axiosError = error as AxiosError;
          if (axiosError?.response?.status === 404) {
            set({
              items: [],
              appliedCoupon: null,
              totals: null,
              loading: false,
            });
          } else {
            set({ loading: false });
          }
        }
      },

      // Fetch cart totals from API
      fetchTotals: async () => {
        try {
          set({ loading: true });
          const response = await cartApi.getTotals();
          set({
            totals: response,
            appliedCoupon: response.appliedCoupon || null,
            loading: false,
          });
        } catch (error) {
          console.error("Error fetching cart totals:", error);
          // If cart not found (404), set empty totals
          const axiosError = error as AxiosError;
          if (axiosError?.response?.status === 404) {
            set({
              items: [],
              appliedCoupon: null,
              totals: null,
              loading: false,
            });
          } else {
            set({ loading: false });
          }
        }
      },

      // Add item to cart via API
      addToCart: async (bookId: string, quantity: number = 1) => {
        try {
          set({ loading: true });
          const response = await cartApi.addItem({ bookId, quantity });
          set({
            items: response.items,
            loading: false,
          });
          // Refresh totals after adding item
          get().fetchTotals();
        } catch (error) {
          console.error("Error adding item to cart:", error);
          set({ loading: false });
        }
      },

      // Remove item from cart via API
      removeFromCart: async (bookId: string) => {
        try {
          set({ loading: true });
          const response = await cartApi.removeItem(bookId);
          set({
            items: response.items,
            loading: false,
          });
          // Refresh totals after removing item
          get().fetchTotals();
        } catch (error) {
          console.error("Error removing item from cart:", error);
          set({ loading: false });
        }
      },

      // Update item quantity via API
      updateQuantity: async (bookId: string, quantity: number) => {
        try {
          if (quantity <= 0) {
            await get().removeFromCart(bookId);
            return;
          }
          set({ loading: true });
          const response = await cartApi.updateQuantity(bookId, quantity);
          set({
            items: response.items,
            loading: false,
          });
          // Refresh totals after updating quantity
          get().fetchTotals();
        } catch (error) {
          console.error("Error updating quantity:", error);
          set({ loading: false });
        }
      },

      // Toggle item selection via API
      toggleSelection: async (bookId: string) => {
        try {
          const item = get().items.find((i) => i.bookId === bookId);
          if (!item) return;

          set({ loading: true });
          const response = await cartApi.changeSelection(
            bookId,
            !item.selected
          );
          set({
            items: response.items,
            loading: false,
          });
          // Refresh totals after toggling selection
          get().fetchTotals();
        } catch (error) {
          console.error("Error toggling selection:", error);
          set({ loading: false });
        }
      },

      // Clear cart via API
      clearCart: async () => {
        try {
          set({ loading: true });
          await cartApi.clear();
          set({ items: [], appliedCoupon: null, totals: null, loading: false });
        } catch (error) {
          console.error("Error clearing cart:", error);
          set({ loading: false });
        }
      },

      // Apply coupon via API
      applyCoupon: async (code: string) => {
        try {
          set({ loading: true });
          const response = await cartApi.applyCoupon({ code });
          set({
            items: response.items,
            appliedCoupon: response.appliedCoupon || null,
            loading: false,
          });
          // Refresh totals after applying coupon
          get().fetchTotals();
        } catch (error) {
          console.error("Error applying coupon:", error);
          set({ loading: false });
          throw error; // Re-throw to handle in UI
        }
      },

      // Remove coupon via API
      removeCoupon: async () => {
        try {
          set({ loading: true });
          const response = await cartApi.removeCoupon();
          set({
            items: response.items,
            appliedCoupon: null,
            loading: false,
          });
          // Refresh totals after removing coupon
          get().fetchTotals();
        } catch (error) {
          console.error("Error removing coupon:", error);
          set({ loading: false });
        }
      },

      // Get total number of items
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      // Get selected items
      getSelectedItems: () => {
        return get().items.filter((item) => item.selected);
      },
    }),
    {
      name: "book-cart",
    }
  )
);

// Re-export types for convenience
export type { CartItem, CartTotals };
