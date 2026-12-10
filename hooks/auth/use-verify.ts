import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/auth";
import { extractAuthTokens, saveAuthTokens } from "@/lib/auth-tokens";
import { getApiErrorMessage } from "@/lib/axios";
import { getRedirectPathByRole, resolveUserRoleAfterAuth } from "@/lib/auth-role";
import { PROFILE_QUERY_KEY } from "@/hooks/queries/use-profile-query";
import { useIsMounted } from "@/hooks/use-is-mounted";

export function useVerify() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const isMounted = useIsMounted();
  const [isLoading, setIsLoading] = useState(false);
  const email = isMounted ? localStorage.getItem("register_email") || "" : "";

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Countdown timer for resending OTP
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (index: number, value: string) => {
    if (value && isNaN(Number(value))) return; // only allow numeric characters

    const newOtp = [...otp];
    // Take the last character typed
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setError("");

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        // If current box is empty, delete previous digit and focus it
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      } else {
        // If current box is filled, delete current digit
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (pasteData.length === 6 && /^\d+$/.test(pasteData)) {
      const newOtp = pasteData.split("");
      setOtp(newOtp);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");

    if (code.length < 6) {
      setError("Please enter the full 6-digit OTP code");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await authService.verifyEmail(email, code);
      if (data.success) {
        const { token, refreshToken } = extractAuthTokens(data);
        saveAuthTokens(token, refreshToken, 7);
        queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });

        // Clean temporary register email from localStorage
        if (typeof window !== "undefined") {
          localStorage.removeItem("register_email");
        }

        const role = await resolveUserRoleAfterAuth(data, token ?? undefined);
        const targetPath = getRedirectPathByRole(role);

        setSuccess(true);
        setError("");

        // Automatically navigate based on role (ADMIN -> /admin, USER -> /)
        setTimeout(() => {
          router.push(targetPath);
        }, 2000);
      } else {
        setError(data.message || "Verification failed");
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "An error occurred during verification"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;

    if (!email) {
      setError("Email address is missing. Please register again.");
      return;
    }

    setIsLoading(true);
    setError("");
    setInfoMessage("");

    try {
      const data = await authService.resendOtp(email);
      if (data.success) {
        setInfoMessage(data.message || "A new verification code has been sent.");
        setTimeLeft(60); // reset timer
      } else {
        setError(data.message || "Failed to resend code");
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "An error occurred while resending the code"));
    } finally {
      setIsLoading(false);
    }
  };

  return {
    otp,
    timeLeft,
    error,
    setError,
    infoMessage,
    success,
    isLoading,
    email,
    inputRefs,
    handleChange,
    handleKeyDown,
    handlePaste,
    handleSubmit,
    handleResend
  };
}
