import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authService } from "@/services/auth";
import { getApiErrorMessage, isOtpMaxAttemptsError } from "@/lib/axios";
import { MIN_PASSWORD_LENGTH, PASSWORD_TOO_SHORT_MESSAGE } from "@/lib/validation";
import { getOtpRetryAfterSeconds, OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/otp";
import { extractAuthTokens, saveAuthTokens } from "@/lib/auth-tokens";
import { getRedirectPathByRole, resolveUserRoleAfterAuth } from "@/lib/auth-role";
import { PROFILE_QUERY_KEY } from "@/hooks/queries/use-profile-query";
import { useOtpCooldown } from "@/hooks/auth/use-otp-cooldown";
import { useEmailVerificationPrompt } from "@/hooks/auth/use-email-verification-prompt";

export type LoginAuthMode = "login" | "forgot_email" | "reset_password";

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Login form states
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const emailVerification = useEmailVerificationPrompt(setError);
  const [success, setSuccess] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/");
  const [isUnverifiedGoogle, setIsUnverifiedGoogle] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Mock Google modal state (development only)
  const [showMockGoogle, setShowMockGoogle] = useState(false);
  const isDevelopment = process.env.NODE_ENV === "development";

  const [authMode, setAuthMode] = useState<LoginAuthMode>("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState("");
  const [otpAttemptsExceeded, setOtpAttemptsExceeded] = useState(false);
  const [isResendingResetOtp, setIsResendingResetOtp] = useState(false);
  const [resetOtpSentTo, setResetOtpSentTo] = useState("");
  const { secondsLeft: resetOtpCooldown, startCooldown } = useOtpCooldown();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError("");
    if (resetSuccessMessage) setResetSuccessMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!formData.email.trim()) return setError("Email is required");
    if (!formData.password) return setError("Password is required");

    setIsLoading(true);
    setError("");

    try {
      const data = await authService.login(formData);
      if (data.success) {
        const cookieDays = formData.rememberMe ? 7 : 1;
        const { token, refreshToken } = extractAuthTokens(data);
        saveAuthTokens(token, refreshToken, cookieDays);
        queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });

        const role = await resolveUserRoleAfterAuth(data, token ?? undefined);
        const targetPath = getRedirectPathByRole(role);
        setRedirectPath(targetPath);

        setSuccess(true);
        setError("");

        // Auto navigate based on role (ADMIN -> /admin, USER -> /)
        setTimeout(() => {
          router.push(targetPath);
        }, 1500);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err: unknown) {
      emailVerification.checkLoginError(err, formData.email);
      setError(getApiErrorMessage(err, "An error occurred"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setError("Email is required");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const data = await authService.forgotPassword(forgotEmail);
      if (data.success) {
        setAuthMode("reset_password");
        setResetOtpSentTo(forgotEmail);
        startCooldown(OTP_RESEND_COOLDOWN_SECONDS);
        setOtpAttemptsExceeded(false);
        setError("");
      } else {
        setError(data.message || "Failed to send OTP");
      }
    } catch (err: unknown) {
      const retryAfter = getOtpRetryAfterSeconds(err);
      if (retryAfter && resetOtpSentTo === forgotEmail) {
        // A code was already sent to this email, so let the user enter it
        startCooldown(retryAfter);
        setAuthMode("reset_password");
      }
      setError(getApiErrorMessage(err, "An error occurred"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    if (!forgotEmail.trim() || isResendingResetOtp || resetOtpCooldown > 0) return;
    setIsResendingResetOtp(true);
    setError("");
    setResetSuccessMessage("");
    try {
      const data = await authService.forgotPassword(forgotEmail);
      if (data.success) {
        setForgotOtp("");
        startCooldown(OTP_RESEND_COOLDOWN_SECONDS);
        setOtpAttemptsExceeded(false);
        setResetSuccessMessage("A new reset OTP has been sent to your email.");
      } else {
        setError(data.message || "Failed to resend OTP");
      }
    } catch (err: unknown) {
      const retryAfter = getOtpRetryAfterSeconds(err);
      if (retryAfter) startCooldown(retryAfter);
      setError(getApiErrorMessage(err, "Failed to resend OTP"));
    } finally {
      setIsResendingResetOtp(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp.trim()) return setError("OTP is required");
    if (!newPassword) return setError("New password is required");
    if (newPassword.length < MIN_PASSWORD_LENGTH) return setError(PASSWORD_TOO_SHORT_MESSAGE);

    setIsLoading(true);
    setError("");
    try {
      const data = await authService.resetPassword({
        email: forgotEmail,
        otp: forgotOtp,
        newPassword
      });
      if (data.success) {
        setResetSuccessMessage("Password reset successfully. You can now login.");
        setOtpAttemptsExceeded(false);
        setSuccess(true);
        setError("");
      } else {
        setError(data.message || "Failed to reset password");
      }
    } catch (err: unknown) {
      if (isOtpMaxAttemptsError(err)) {
        setForgotOtp("");
        setOtpAttemptsExceeded(true);
      }
      setError(getApiErrorMessage(err, "An error occurred"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async (realIdToken?: string) => {
    if (!realIdToken) {
      return "OPEN_MOCK";
    }
    setIsGoogleLoading(true);
    setError("");
    try {
      const data = await authService.googleLogin(realIdToken);
      if (data.success) {
        if (data.isVerified === false) {
          if (typeof window !== "undefined") {
            localStorage.setItem("register_email", data.email);
            localStorage.setItem("is_google_register", "true");
          }
          setIsUnverifiedGoogle(true);
          setSuccess(true);
          setError("");

          // Redirect to verify page after 2 seconds
          setTimeout(() => {
            router.push("/verify");
          }, 2000);
        } else {
          const { token, refreshToken } = extractAuthTokens(data);
          saveAuthTokens(token, refreshToken, 7);
          queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
          if (typeof window !== "undefined") {
            // Check if user logged in via Google and hasn't set a traditional password yet
            if (data.hasPassword === false || data.user?.hasPassword === false || data.isNewUser || !data.hasPassword) {
              localStorage.setItem("prompt_set_password", "true");
            }
          }

          const role = await resolveUserRoleAfterAuth(data, token ?? undefined);
          const targetPath = getRedirectPathByRole(role);
          setRedirectPath(targetPath);

          setIsUnverifiedGoogle(false);
          setSuccess(true);
          setError("");

          // Auto navigate based on role (ADMIN -> /admin, USER -> /)
          setTimeout(() => {
            router.push(targetPath);
          }, 1500);
        }
      } else {
        setError(data.message || "Google login failed");
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "An error occurred during Google login"));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Wrapper: chỉ cho phép mở MockGoogleModal ở môi trường development
  const handleGoogleLoginClick = async (realIdToken?: string) => {
    const result = await handleGoogleLogin(realIdToken);
    if (result === "OPEN_MOCK") {
      if (isDevelopment) {
        setShowMockGoogle(true);
      } else {
        toast.info("Google Sign-In is loading. Please try again in a moment.");
      }
    }
  };

  const handleMockGoogleSelect = async (email: string, name: string) => {
    const mockToken = `mock_google_token_${email}_${encodeURIComponent(name)}_googleid_${email.split("@")[0]}`;
    await handleGoogleLogin(mockToken);
    setShowMockGoogle(false);
  };

  const handleCloseMockGoogle = () => {
    setShowMockGoogle(false);
  };

  const handleBackToLoginAfterReset = () => {
    setSuccess(false);
    setResetSuccessMessage("");
    setOtpAttemptsExceeded(false);
    setAuthMode("login");
    setForgotEmail("");
    setForgotOtp("");
    setNewPassword("");
  };

  return {
    formData, showPassword, setShowPassword, error, setError,
    success, setSuccess, redirectPath, isLoading, isGoogleLoading,
    isUnverifiedGoogle, isDevelopment, showMockGoogle, setShowMockGoogle,
    authMode, setAuthMode, forgotEmail, setForgotEmail, forgotOtp, setForgotOtp,
    newPassword, setNewPassword, showNewPassword, setShowNewPassword,
    resetSuccessMessage, setResetSuccessMessage,
    otpAttemptsExceeded, isResendingResetOtp, resetOtpCooldown, emailVerification,
    handleChange, handleSubmit, handleForgotPasswordSubmit,
    handleResetPasswordSubmit, handleResendResetOtp,
    handleGoogleLogin, handleGoogleLoginClick, handleMockGoogleSelect,
    handleCloseMockGoogle, handleBackToLoginAfterReset,
  };
}

export type UseLoginReturn = ReturnType<typeof useLogin>;
