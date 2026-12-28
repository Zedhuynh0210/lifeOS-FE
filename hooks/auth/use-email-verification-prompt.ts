import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { authService } from "@/services/auth";
import { getApiErrorMessage } from "@/lib/axios";
import { getOtpRetryAfterSeconds } from "@/lib/otp";

/** Lets a user whose login was refused because of an unverified email go and enter a code. */
export function useEmailVerificationPrompt(setError: (message: string) => void) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  const checkLoginError = (err: unknown, loginEmail: string) => {
    const isUnverified =
      axios.isAxiosError(err) &&
      err.response?.status === 403 &&
      (err.response.data as { isVerified?: boolean } | undefined)?.isVerified === false;
    setEmail(isUnverified ? loginEmail.trim() : "");
  };

  const goToVerification = async () => {
    if (!email || isSending) return;
    setIsSending(true);
    try {
      await authService.resendOtp(email);
    } catch (err: unknown) {
      // When throttled, a code was sent recently, so the user can still enter it
      if (!getOtpRetryAfterSeconds(err)) {
        setError(getApiErrorMessage(err, "Failed to send verification code"));
        setIsSending(false);
        return;
      }
    }
    localStorage.setItem("register_email", email);
    router.push("/verify");
  };

  return { isRequired: Boolean(email), isSending, checkLoginError, goToVerification };
}

export type UseEmailVerificationPromptReturn = ReturnType<typeof useEmailVerificationPrompt>;
