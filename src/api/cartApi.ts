import axiosClient from "./axiosClient";
import type {
  Cart,
  CartTotals,
  AddToCartDTO,
  ApplyCouponDTO,
} from "../types/cart";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// Cart APIs
export const cartApi = {
  // Get user's cart
  get: async (): Promise<Cart> => {
    const response = await axiosClient.get<ApiResponse<Cart>>("/cart");
    return response.data.data;
  },

  // Add item to cart
  addItem: async (data: AddToCartDTO): Promise<Cart> => {
    const response = await axiosClient.post<ApiResponse<Cart>>(
      "/cart/items",
      data
    );
    return response.data.data;
  },

  // Remove item from cart
  removeItem: async (bookId: string): Promise<Cart> => {
    const response = await axiosClient.delete<ApiResponse<Cart>>(
      `/cart/items/${bookId}`
    );
    return response.data.data;
  },

  // Update item quantity
  updateQuantity: async (bookId: string, quantity: number): Promise<Cart> => {
    const response = await axiosClient.put<ApiResponse<Cart>>(
      `/cart/items/${bookId}/quantity`,
      { quantity }
    );
    return response.data.data;
  },

  // Change item selection
  changeSelection: async (bookId: string, selected: boolean): Promise<Cart> => {
    try {
      const response = await axiosClient.patch<ApiResponse<Cart>>(
        `/cart/items/${bookId}/selection`,
        { selected }
      );
      return response.data.data;
    } catch (err) {
      console.log(err);
      throw err;
    }
  },

  // Clear cart
  clear: async (): Promise<void> => {
    await axiosClient.delete("/cart");
  },

  // Apply coupon
  applyCoupon: async (data: ApplyCouponDTO): Promise<Cart> => {
    const response = await axiosClient.post<ApiResponse<Cart>>(
      "/cart/coupon",
      data
    );
    return response.data.data;
  },

  // Remove coupon
  removeCoupon: async (): Promise<Cart> => {
    const response = await axiosClient.delete<ApiResponse<Cart>>(
      "/cart/coupon"
    );
    return response.data.data;
  },

  // Get cart totals
  getTotals: async (): Promise<CartTotals> => {
    const response = await axiosClient.get<ApiResponse<CartTotals>>(
      "/cart/totals"
    );
    return response.data.data;
  },

  // Validate cart before order
  validate: async (): Promise<{ valid: boolean; errors?: string[] }> => {
    const response = await axiosClient.get<
      ApiResponse<{ valid: boolean; errors?: string[] }>
    >("/cart/validate");
    return response.data.data;
  },
};

export default cartApi;
