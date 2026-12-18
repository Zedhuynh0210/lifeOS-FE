import type {
  CallSessionStatus,
  CallType,
  MessageCallInfo,
} from "@/types/call";

export function normalizeCallType(raw?: string): CallType {
  return (raw || "").toUpperCase() === "VIDEO" ? "VIDEO" : "AUDIO";
}

export function normalizeCallStatus(
  raw?: string,
  fallback: CallSessionStatus = "RINGING"
): CallSessionStatus {
  const upper = (raw || fallback).toUpperCase();
  if (
    upper === "RINGING" ||
    upper === "ACTIVE" ||
    upper === "ONGOING" ||
    upper === "ENDED" ||
    upper === "MISSED" ||
    upper === "REJECTED" ||
    upper === "CANCELLED"
  ) {
    return upper;
  }
  return fallback;
}

export function mapMessageCallInfo(
  raw?: Partial<MessageCallInfo> | null
): MessageCallInfo | null {
  if (!raw || typeof raw !== "object") return null;
  return {
    callType: normalizeCallType(raw.callType),
    callStatus: normalizeCallStatus(raw.callStatus, "ENDED"),
    durationSeconds:
      typeof raw.durationSeconds === "number" ? raw.durationSeconds : undefined,
  };
}

export function formatCallDuration(totalSeconds?: number | null): string {
  if (
    typeof totalSeconds !== "number" ||
    !Number.isFinite(totalSeconds) ||
    totalSeconds < 0
  ) {
    return "00:00";
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}
