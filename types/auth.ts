export interface UserSettings {
  theme?: "light" | "dark";
  notifications?: boolean;
}

export interface UserSubscriptionSummary {
  tier?: "FREE" | "PLUS" | "PRO" | string;
  plan?: "FREE" | "PLUS" | "PRO" | string;
  planCode?: string | null;
  status?: string;
  expiresAt?: string | null;
  currentPeriodEnd?: string | null;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  age: number | null;
  phone: string | null;
  avatar: string;
  role: string;
  hasPassword?: boolean;
  authProvider?: "local" | "google" | string;
  subscription?: UserSubscriptionSummary | null;
  plan?: string;
  tier?: string;
  planTier?: string;
  currentPlan?: string;
  settings?: UserSettings;
  createdAt: string;
  updatedAt: string;
}

export interface SetPasswordRequest {
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface LoginCredentials {
  email: string;
  password?: string;
  rememberMe?: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword?: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password?: string;
  confirmPassword?: string;
  agreeToTerms?: boolean;
}
