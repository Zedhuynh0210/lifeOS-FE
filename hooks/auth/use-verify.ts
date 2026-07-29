import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import { setCookie } from "@/lib/cookies";

export function useVerify() {
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Retrieve email from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedEmail = localStorage.getItem("register_email");
      if (storedEmail) {
        setEmail(storedEmail);
      }
    }
  }, []);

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
        // Save security JWT token to client cookies for 7 days
        setCookie("token", data.token, 7);

        // Clean temporary register email from localStorage
        if (typeof window !== "undefined") {
          localStorage.removeItem("register_email");
        }

        setSuccess(true);
        setError("");

        // Automatically navigate to homepage after 2 seconds
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        setError(data.message || "Verification failed");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during verification";
      setError(errMsg);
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
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred while resending the code";
      setError(errMsg);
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
