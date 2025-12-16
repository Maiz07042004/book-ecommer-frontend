import authApi from "@/api/authApi";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  sendResetCode: (email: string) => Promise<boolean>;
  verifyResetCode: (
    email: string,
    code: string
  ) => Promise<{ resetToken: string; expiresIn: number } | undefined>;
  resetPassword: (resetToken: string, newPassword: string) => Promise<boolean>;
}

// Mock user database
const mockUsers: { email: string; password: string; name: string }[] = [
  { email: "demo@example.com", password: "123456", name: "Demo User" },
];

// Store reset codes temporarily
const resetCodes: Record<string, string> = {};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        // Simulate API call
        // await new Promise((resolve) => setTimeout(resolve, 1000));

        // const user = mockUsers.find(
        //   (u) => u.email === email && u.password === password
        // );
        try {
          const response = await authApi.login({ email, password });
          if (response) {
            localStorage.setItem("token", response);
            const user = await authApi.getProfile();
            if (user) {
              set({
                user: {
                  id: Date.now().toString(),
                  email: user.email,
                  name: user.fullName,
                },
                isAuthenticated: true,
              });
              return true;
            }
          }
        } catch (error) {
          return false;
        }
      },

      register: async (name: string, email: string, password: string) => {
        // Simulate API call
        // await new Promise((resolve) => setTimeout(resolve, 1000));
        try {
          const response = await authApi.register({
            fullName: name,
            email,
            password,
          });
          if (response) {
            localStorage.setItem("token", response);
            const user = await authApi.getProfile();
            if (user) {
              set({
                user: {
                  id: Date.now().toString(),
                  email: user.email,
                  name: user.fullName,
                },
                isAuthenticated: true,
              });
              return true;
            }
          }
        } catch (error) {
          return false;
        }

        // const exists = mockUsers.find((u) => u.email === email);
        // if (exists) {
        //   return false;
        // }

        // mockUsers.push({ email, password, name });
        // set({
        //   user: { id: Date.now().toString(), email, name },
        //   isAuthenticated: true,
        // });
        // return true;
      },

      logout: () => {
        localStorage.removeItem("token");
        set({ user: null, isAuthenticated: false });
      },

      sendResetCode: async (email: string) => {
        try {
          const response = await authApi.forgotPassword(email);
          if (response) {
            return true;
          }
        } catch (error) {
          return false;
        }
        // await new Promise((resolve) => setTimeout(resolve, 1000));

        // const user = mockUsers.find((u) => u.email === email);
        // if (!user) return false;

        // // Generate 6-digit code
        // const code = Math.floor(100000 + Math.random() * 900000).toString();
        // resetCodes[email] = code;

        // // In real app, send email here
        // console.log(`Reset code for ${email}: ${code}`);
        // alert(`Mã xác nhận đã được gửi đến email của bạn: ${code}`);

        // return true;
      },

      verifyResetCode: async (
        email: string,
        otp: string
      ): Promise<{
        resetToken: string;
        expiresIn: number;
      }> => {
        try {
          const response = await authApi.verifyOtp(email, otp);
          if (response) {
            return response;
          }
        } catch (error) {
          return;
        }
      },

      resetPassword: async (resetToken: string, newPassword: string) => {
        try {
          const response = await authApi.resetPassword({
            resetToken,
            newPassword,
          });
          if (response) {
            return response;
          }
        } catch (error) {
          return false;
        }
        // await new Promise((resolve) => setTimeout(resolve, 1000));

        // const userIndex = mockUsers.findIndex((u) => u.email === email);
        // if (userIndex === -1) return false;

        // mockUsers[userIndex].password = newPassword;
        // delete resetCodes[email];

        // return true;
      },
    }),
    {
      name: "book-auth",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
