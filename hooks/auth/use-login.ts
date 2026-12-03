import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import { setCookie } from "@/lib/cookies";

export function useLogin() {
  const router = useRouter();

  // Login form states
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isUnverifiedGoogle, setIsUnverifiedGoogle] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Forgot / Reset password states
  const [authMode, setAuthMode] = useState<"login" | "forgot_email" | "reset_password">("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState("");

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
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.password) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await authService.login(formData);
      if (data.success) {
        // Save security JWT token to client cookies for 7 days
        const cookieDays = formData.rememberMe ? 7 : 1;
        setCookie("token", data.token, cookieDays);

        setSuccess(true);
        setError("");

        // Auto navigate to homepage after 2 seconds
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        setError(data.message || "Login failed");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred";
      setError(errMsg);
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
        setError("");
      } else {
        setError(data.message || "Failed to send OTP");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp.trim()) {
      setError("OTP is required");
      return;
    }
    if (!newPassword) {
      setError("New password is required");
      return;
    }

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
        setSuccess(true);
        setError("");
      } else {
        setError(data.message || "Failed to reset password");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred";
      setError(errMsg);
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
          setCookie("token", data.token, 7);
          if (typeof window !== "undefined") {
            // Check if user logged in via Google and hasn't set a traditional password yet
            if (data.hasPassword === false || data.user?.hasPassword === false || data.isNewUser || !data.hasPassword) {
              localStorage.setItem("prompt_set_password", "true");
            }
          }
          setIsUnverifiedGoogle(false);
          setSuccess(true);
          setError("");
          
          // Auto navigate to homepage after 1.5 seconds
          setTimeout(() => {
            router.push("/");
          }, 1500);
        }
      } else {
        setError(data.message || "Google login failed");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during Google login";
      setError(errMsg);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return {
    formData,
    showPassword,
    setShowPassword,
    error,
    setError,
    success,
    setSuccess,
    isLoading,
    isGoogleLoading,
    isUnverifiedGoogle,
    authMode,
    setAuthMode,
    forgotEmail,
    setForgotEmail,
    forgotOtp,
    setForgotOtp,
    newPassword,
    setNewPassword,
    showNewPassword,
    setShowNewPassword,
    resetSuccessMessage,
    setResetSuccessMessage,
    handleChange,
    handleSubmit,
    handleForgotPasswordSubmit,
    handleResetPasswordSubmit,
    handleGoogleLogin
  };
}
