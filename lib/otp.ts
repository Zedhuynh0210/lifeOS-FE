import axios from "axios";
import { getApiErrorCode } from "@/lib/axios";

export const OTP_RESEND_COOLDOWN_SECONDS = 60;

/** Seconds to wait before another OTP can be requested, or null if the error is not an OTP send limit. */
export function getOtpRetryAfterSeconds(err: unknown): number | null {
  if (!axios.isAxiosError(err) || getApiErrorCode(err) !== "OTP_RATE_LIMITED") {
    return null;
  }
  const seconds = Number(
    (err.response?.data as { retryAfterSeconds?: number } | undefined)
      ?.retryAfterSeconds
  );
  return Number.isFinite(seconds) && seconds > 0
    ? Math.ceil(seconds)
    : OTP_RESEND_COOLDOWN_SECONDS;
}

/** 45 -> "45s", 3540 -> "59:00" */
export function formatCountdown(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${String(totalSeconds % 60).padStart(2, "0")}`;
}
