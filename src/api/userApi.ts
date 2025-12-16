import {
  Gender,
  Status,
  User,
  UserRegistrationDTO,
  UserRegistrationDTOSchema,
} from "@/types/user";
import axiosClient from "./axiosClient";

export interface ListUsersQuery {
  page?: number;
  limit?: number;
  email?: string;
  status?: string;
  role?: string;
  createdFrom?: Date | undefined;
  createdTo?: Date | undefined;
}
export interface AdminUpdateDTO {
  fullName?: string;
  phoneNumber?: string;
  gender?: Gender;
  status?: Status;
  password?: string;
}
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const userApi = {
  list: async (query: ListUsersQuery): Promise<User[]> => {
    const response = await axiosClient.get<ApiResponse<User[]>>("/users", {
      params: query,
    });
    return response.data.data;
  },
  get: async (id: string): Promise<User> => {
    const response = await axiosClient.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data;
  },
  updateAdmin: async (
    id: string,
    userUpdateDTO: AdminUpdateDTO
  ): Promise<User> => {
    const response = await axiosClient.put<ApiResponse<User>>(
      `/users/admin/${id}`,
      userUpdateDTO
    );
    return response.data.data;
  },
  createAdmin: async (
    userRegistrationDTO: UserRegistrationDTO
  ): Promise<string> => {
    const response = await axiosClient.post<ApiResponse<string>>(
      `/users/admin`,
      userRegistrationDTO
    );
    return response.data.data;
  },
  updateUserStatus: async (id: string, status: Status): Promise<string> => {
    const response = await axiosClient.patch<ApiResponse<string>>(
      `/users/${id}/status`,
      { status }
    );
    return response.data.data;
  },
};
