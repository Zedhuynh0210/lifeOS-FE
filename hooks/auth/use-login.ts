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
  const [isLoading, setIsLoading] = useState(false);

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
        // Save JWT token in client-side cookies
        const cookieDays = formData.rememberMe ? 30 : 7;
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
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during login";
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
      if (data.success === true || data.success === 'true') {
        setResetSuccessMessage(data.message || "Password reset code has been sent to your email.");
        setError("");
        setSuccess(false);
        setAuthMode("reset_password");
      } else {
        setError(data.message || "Failed to send reset code");
      }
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
      setError("Verification code is required");
      return;
    }
    if (forgotOtp.length !== 6) {
      setError("Verification code must be exactly 6 digits");
      return;
    }
    if (!newPassword) {
      setError("New password is required");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const data = await authService.resetPassword({
        email: forgotEmail,
        otp: forgotOtp,
        newPassword: newPassword
      });
      if (data.success === true || data.success === 'true') {
        setForgotOtp("");
        setNewPassword("");
        setResetSuccessMessage(data.message || "Password reset successfully. You can now login with your new password.");
        setError("");
        setSuccess(false);
        setAuthMode("login");
      } else {
        setError(data.message || "Failed to reset password");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred";
      setError(errMsg);
    } finally {
      setIsLoading(false);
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
    handleResetPasswordSubmit
  };
}
