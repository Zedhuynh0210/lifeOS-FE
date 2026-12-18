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

export function translateCallContentToEnglish(raw?: string | null): string | null {
  const text = (raw || "").trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  if (!lower.includes("cuộc gọi") && !lower.includes("cuoc goi")) {
    return null;
  }

  const isVideo = lower.includes("video");
  const base = isVideo ? "Video call" : "Voice call";
  const durationMatch = text.match(/\b\d{1,2}:\d{2}(?::\d{2})?\b/);

  if (lower.includes("nhỡ") || lower.includes("nho")) {
    return isVideo ? "Missed video call" : "Missed voice call";
  }
  if (lower.includes("từ chối") || lower.includes("tu choi")) {
    return `${base} declined`;
  }
  if (lower.includes("hủy") || lower.includes("huỷ") || lower.includes("huy")) {
    return `${base} cancelled`;
  }
  if (durationMatch) {
    return `${base} · ${durationMatch[0]}`;
  }
  return base;
}

export function formatCallHistoryLabel(
  callInfo?: MessageCallInfo | null,
  rawContent?: string | null
): string {
  if (callInfo) {
    const isVideo = callInfo.callType === "VIDEO";
    const base = isVideo ? "Video call" : "Voice call";
    if (callInfo.callStatus === "MISSED") {
      return isVideo ? "Missed video call" : "Missed voice call";
    }
    if (callInfo.callStatus === "REJECTED") return `${base} declined`;
    if (callInfo.callStatus === "CANCELLED") return `${base} cancelled`;
    if (callInfo.durationSeconds && callInfo.durationSeconds > 0) {
      return `${base} · ${formatCallDuration(callInfo.durationSeconds)}`;
    }
    const translated = translateCallContentToEnglish(rawContent);
    return translated || base;
  }

  const translated = translateCallContentToEnglish(rawContent);
  if (translated) return translated;
  return (rawContent || "").trim() || "Voice call";
}
