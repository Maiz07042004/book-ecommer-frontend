import {
  Coupon,
  CouponCondDTO,
  CouponCreateDTO,
  CouponUpdateDTO,
} from "@/types/coupon";
import axiosClient from "./axiosClient";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const couponApi = {
  create: async (data: CouponCreateDTO): Promise<string> => {
    const response = await axiosClient.post<ApiResponse<string>>(
      "/coupons",
      data
    );
    return response.data.data;
  },
  update: async (id: string, data: CouponUpdateDTO): Promise<string> => {
    const response = await axiosClient.patch<ApiResponse<string>>(
      `/coupons/${id}`,
      data
    );
    return response.data.data;
  },
  activate: async (id: string): Promise<string> => {
    const response = await axiosClient.post<ApiResponse<string>>(
      `/coupons/${id}/activate`
    );
    return response.data.data;
  },
  deactivate: async (id: string): Promise<string> => {
    const response = await axiosClient.post<ApiResponse<string>>(
      `/coupons/${id}/deactivate`
    );
    return response.data.data;
  },
  delete: async (id: string): Promise<string> => {
    const response = await axiosClient.delete<ApiResponse<string>>(
      `/coupons/${id}`
    );
    return response.data.data;
  },
  list: async (params: CouponCondDTO = {}): Promise<Coupon[]> => {
    const response = await axiosClient.get<ApiResponse<Coupon[]>>("/coupons", {
      params,
    });
    return response.data.data;
  },
  get: async (id: string): Promise<Coupon> => {
    const response = await axiosClient.get<ApiResponse<Coupon>>(
      `/coupons/${id}`
    );
    return response.data.data;
  },
};
