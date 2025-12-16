import axiosClient from "./axiosClient";
import type { Order, CreateOrderDTO, OrderListResponse } from "../types/order";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// Order APIs
export const orderApi = {
  // Create new order
  create: async (data: CreateOrderDTO): Promise<Order> => {
    const response = await axiosClient.post<ApiResponse<Order>>(
      "/orders",
      data
    );
    return response.data.data;
  },

  // Get order by ID
  get: async (orderId: string): Promise<Order> => {
    const response = await axiosClient.get<ApiResponse<Order>>(
      `/orders/${orderId}`
    );
    return response.data.data;
  },

  // List user's orders
  listMyOrders: async (
    params: { page?: number; limit?: number } = {}
  ): Promise<Order[]> => {
    const response = await axiosClient.get<ApiResponse<Order[]>>("/orders", {
      params,
    });
    return response.data.data;
  },

  // Cancel order
  cancel: async (orderId: string): Promise<Order> => {
    const response = await axiosClient.post<ApiResponse<Order>>(
      `/orders/${orderId}/cancel`
    );
    return response.data.data;
  },

  // Admin: List all orders
  listAll: async (
    params: { page?: number; limit?: number; status?: string } = {}
  ): Promise<Order[]> => {
    const response = await axiosClient.get<ApiResponse<Order[]>>(
      "/admin/orders",
      { params }
    );
    return response.data.data;
  },

  // Admin: Approve order
  approve: async (orderId: string): Promise<Order> => {
    const response = await axiosClient.post<ApiResponse<Order>>(
      `/admin/orders/${orderId}/approve`
    );
    return response.data.data;
  },

  // Admin: Reject order
  reject: async (orderId: string, reason: string): Promise<Order> => {
    const response = await axiosClient.post<ApiResponse<Order>>(
      `/admin/orders/${orderId}/reject`,
      { reason }
    );
    return response.data.data;
  },

  // Admin: Ship order
  ship: async (orderId: string): Promise<Order> => {
    const response = await axiosClient.post<ApiResponse<Order>>(
      `/admin/orders/${orderId}/ship`
    );
    return response.data.data;
  },

  // Admin: Mark as delivered
  deliver: async (orderId: string): Promise<Order> => {
    const response = await axiosClient.post<ApiResponse<Order>>(
      `/admin/orders/${orderId}/deliver`
    );
    return response.data.data;
  },
};

export default orderApi;
