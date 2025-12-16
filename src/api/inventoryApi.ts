import axiosClient from "./axiosClient";

export interface UpdateQuantityCommand {
  bookId: string;
  quantity: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const inventoryApi = {
  updateQuantity: async (
    command: UpdateQuantityCommand
  ): Promise<ApiResponse<boolean>> => {
    const response = await axiosClient.put<ApiResponse<boolean>>(
      `/inventory/${command.bookId}/quantity`,
      { quantity: command.quantity }
    );
    return response.data;
  },
};
