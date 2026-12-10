import apiClient from "@/lib/axios";
import { getRefreshToken } from "@/lib/auth-tokens";
import {
  ChangePasswordRequest,
  LoginCredentials,
  RegisterCredentials,
  ResetPasswordRequest,
  SetPasswordRequest,
} from "@/types/auth";

export const authService = {
  async login(credentials: LoginCredentials) {
    const response = await apiClient.post("users/login", {
      email: credentials.email,
      password: credentials.password
    });
    return response.data;
  },

  async register(credentials: RegisterCredentials) {
    const response = await apiClient.post("users/register", {
      name: credentials.name,
      email: credentials.email,
      password: credentials.password,
      confirmPassword: credentials.confirmPassword
    });
    return response.data;
  },

  async verifyEmail(email: string, otp: string) {
    const response = await apiClient.post("users/verify-email", { email, otp });
    return response.data;
  },

  async resendOtp(email: string) {
    const response = await apiClient.post("users/resend-otp", { email });
    return response.data;
  },

  async forgotPassword(email: string) {
    const response = await apiClient.post("users/forgot-password", { email });
    return response.data;
  },

  async resetPassword(data: ResetPasswordRequest) {
    const response = await apiClient.post("users/reset-password", {
      email: data.email,
      otp: data.otp,
      newPassword: data.newPassword
    });
    return response.data;
  },

  async getProfile() {
    const response = await apiClient.get("users/profile");
    return response.data.user || response.data.data || response.data;
  },

  async updateProfile(formData: FormData) {
    const response = await apiClient.put("users/profile", formData, {
      timeout: 60000, // 60s timeout for image uploads to cloud
    });
    return response.data;
  },

  async changePassword(data: ChangePasswordRequest) {
    const response = await apiClient.put("users/change-password", data);
    return response.data;
  },

  async logout(refreshToken?: string | null) {
    const tokenToRevoke = refreshToken ?? getRefreshToken();
    const response = await apiClient.post(
      "users/logout",
      tokenToRevoke ? { refreshToken: tokenToRevoke } : {}
    );
    return response.data;
  },

  async googleLogin(idToken: string) {
    const response = await apiClient.post("users/google-login", { idToken });
    return response.data;
  },

  async setPassword(data: SetPasswordRequest) {
    const response = await apiClient.put("users/set-password", {
      password: data.password,
      confirmPassword: data.confirmPassword
    });
    return response.data;
  }
};
