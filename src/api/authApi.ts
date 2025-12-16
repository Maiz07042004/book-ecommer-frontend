import {
  User,
  UserAddress,
  UserAddressCreateDTO,
  UserAddressUpdateDTO,
  UserForgotPasswordDTO,
  UserLoginDTO,
  UserRegistrationDTO,
  UserResetPasswordDTO,
  UserUpdateDTO,
} from "@/types/user";
import axiosClient from "./axiosClient";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// Authentication APIs
export const authApi = {
  // Register new user
  register: async (data: UserRegistrationDTO): Promise<string> => {
    try {
      const response = await axiosClient.post<ApiResponse<string>>(
        "/register",
        data
      );
      return response.data.data;
    } catch (error) {
      console.error("Error registering user:", error);
      throw error;
    }
  },

  // Login user
  login: async (data: UserLoginDTO): Promise<string> => {
    try {
      const response = await axiosClient.post<ApiResponse<string>>(
        "/authenticate",
        data
      );
      return response.data.data;
    } catch (error) {
      console.error("Error logging in user:", error);
      throw error;
    }
  },

  // Forgot password
  forgotPassword: async (email: string): Promise<boolean> => {
    try {
      const response = await axiosClient.post<ApiResponse<boolean>>(
        "/forgot-password",
        { email }
      );
      return response.data.data;
    } catch (error) {
      console.error("Error forgot password user:", error);
      throw error;
    }
  },

  // Verify otp
  verifyOtp: async (
    email: string,
    otp: string
  ): Promise<{ resetToken: string; expiresIn: number }> => {
    try {
      const response = await axiosClient.post<
        ApiResponse<{ resetToken: string; expiresIn: number }>
      >("/verify-otp", { email, otp });
      return response.data.data;
    } catch (error) {
      console.error("Error verify otp user:", error);
      throw error;
    }
  },
  // Reset password
  resetPassword: async (data: UserResetPasswordDTO): Promise<boolean> => {
    try {
      const response = await axiosClient.post<ApiResponse<boolean>>(
        "/reset-password",
        data
      );
      return response.data.data;
    } catch (error) {
      console.error("Error reset password user:", error);
      throw error;
    }
  },

  // Get current user profile
  getProfile: async (): Promise<User> => {
    try {
      const response = await axiosClient.get<ApiResponse<User>>(
        "/users/profile"
      );
      return response.data.data;
    } catch (error) {
      console.error("Error getting user profile:", error);
      throw error;
    }
  },
  // getProfile: async (): Promise<User> => {
  //   const response = await axiosClient.get<ApiResponse<User>>("/user/profile");
  //   return response.data.data;
  // },

  // Update profile
  updateProfile: async (data: UserUpdateDTO): Promise<string> => {
    const response = await axiosClient.patch<ApiResponse<string>>(
      "/users/profile/update",
      data
    );
    return response.data.data;
  },

  // Change password
  // changePassword: async (data: ChangePasswordDTO): Promise<void> => {
  //   await axiosClient.post("/user/change-password", data);
  // },

  // Introspect token (verify token)
  // introspectToken: async (): Promise<{ valid: boolean; userId?: string }> => {
  //   const response = await axiosClient.get<
  //     ApiResponse<{ valid: boolean; userId?: string }>
  //   >("/user/introspect");
  //   return response.data.data;
  // },
};

// Address APIs
export const addressApi = {
  // List user addresses
  list: async (): Promise<UserAddress[]> => {
    const response = await axiosClient.get<ApiResponse<UserAddress[]>>(
      `/users/addresses`
    );
    return response.data.data;
  },

  // Get address by id
  get: async (id: string): Promise<UserAddress> => {
    const response = await axiosClient.get<ApiResponse<UserAddress>>(
      `/users/addresses/${id}`
    );
    return response.data.data;
  },

  // Create new address
  create: async (data: UserAddressCreateDTO): Promise<string> => {
    const response = await axiosClient.post<ApiResponse<string>>(
      "/users/addresses",
      data
    );
    return response.data.data;
  },

  // Update address
  update: async (id: string, data: UserAddressUpdateDTO): Promise<boolean> => {
    const response = await axiosClient.put<ApiResponse<boolean>>(
      `/users/addresses/${id}`,
      data
    );
    return response.data.data;
  },
  // update: async (
  //   id: string,
  //   data: Partial<UserAddress>
  // ): Promise<UserAddress> => {
  //   const response = await axiosClient.put<ApiResponse<UserAddress>>(
  //     `/user/addresses/${id}`,
  //     data
  //   );
  //   return response.data.data;
  // },
};

export default authApi;
