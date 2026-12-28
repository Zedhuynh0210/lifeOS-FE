import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authService } from "@/services/auth";
import { extractAuthTokens, saveAuthTokens } from "@/lib/auth-tokens";
import { getApiErrorMessage } from "@/lib/axios";
import { formatCountdown, getOtpRetryAfterSeconds } from "@/lib/otp";
import { getRedirectPathByRole, resolveUserRoleAfterAuth } from "@/lib/auth-role";
import { PROFILE_QUERY_KEY } from "@/hooks/queries/use-profile-query";

export function useRegister() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [canResumeVerification, setCanResumeVerification] = useState(false);
  const [success, setSuccess] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/");
  const [isGoogleSuccess, setIsGoogleSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Mock Google modal state (development only)
  const [showMockGoogle, setShowMockGoogle] = useState(false);
  const isDevelopment = process.env.NODE_ENV === "development";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError("");
    setCanResumeVerification(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!formData.password) {
      setError("Password is required");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!formData.agreeToTerms) {
      setError("You must agree to the Terms & Conditions");
      return;
    }

    setIsLoading(true);
    setCanResumeVerification(false);

    try {
      const data = await authService.register(formData);
      if (data.success) {
        if (typeof window !== "undefined") {
          localStorage.setItem("register_email", formData.email);
        }
        setSuccess(true);
        setError("");

        // Auto navigate to verify page after 2 seconds
        setTimeout(() => {
          router.push("/verify");
        }, 2000);
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err: unknown) {
      const retryAfter = getOtpRetryAfterSeconds(err);
      // Only offer the pending code if this browser started that sign-up. Otherwise the account
      // may hold a password chosen by someone else, which entering the code would activate.
      if (retryAfter && localStorage.getItem("register_email") === formData.email) {
        setCanResumeVerification(true);
        setError(
          `A code was already sent to this email. Enter it to keep the password from your first sign-up, or register again in ${formatCountdown(retryAfter)} to use these new details.`
        );
      } else {
        setError(getApiErrorMessage(err, "An error occurred during registration"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const acceptTerms = () => {
    setFormData(prev => ({ ...prev, agreeToTerms: true }));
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
          setIsGoogleSuccess(false); // Render the registration success layout (OTP prompt)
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
            // Google user needs to set password for standard login
            if (data.hasPassword === false || data.user?.hasPassword === false || data.isNewUser || !data.hasPassword) {
              localStorage.setItem("prompt_set_password", "true");
            }
          }

          const role = await resolveUserRoleAfterAuth(data, token ?? undefined);
          const targetPath = getRedirectPathByRole(role);
          setRedirectPath(targetPath);

          setIsGoogleSuccess(true); // Render login success layout (Direct workspace navigation)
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

  return {
    formData,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    error,
    setError,
    canResumeVerification,
    success,
    redirectPath,
    isGoogleSuccess,
    isLoading,
    isGoogleLoading,
    isDevelopment,
    showTermsModal,
    setShowTermsModal,
    showMockGoogle,
    setShowMockGoogle,
    handleChange,
    handleSubmit,
    acceptTerms,
    handleGoogleLogin,
    handleGoogleLoginClick,
    handleMockGoogleSelect,
    handleCloseMockGoogle
  };
}

export type UseRegisterReturn = ReturnType<typeof useRegister>;
