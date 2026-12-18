"use client";

import { Phone, PhoneMissed, RotateCcw, Video } from "lucide-react";
import { formatCallDuration } from "@/lib/call-format";
import { formatVnDateTime } from "@/lib/date";
import type { CallType } from "@/types/call";
import type { ChatMessageItem } from "@/types/social";

interface ChatCallBubbleProps {
  message: ChatMessageItem;
  isOwn: boolean;
  onCallBack?: (callType: CallType) => void;
}

export default function ChatCallBubble({
  message,
  isOwn,
  onCallBack,
}: ChatCallBubbleProps) {
  const callInfo = message.callInfo;
  const callType: CallType = callInfo?.callType === "VIDEO" ? "VIDEO" : "AUDIO";
  const status = callInfo?.callStatus;
  const isMissedOrRejected =
    status === "MISSED" || status === "REJECTED" || status === "CANCELLED";

  const fallbackLabel = (() => {
    const base = callType === "VIDEO" ? "Video call" : "Voice call";
    if (status === "MISSED") return `Missed ${base.toLowerCase()}`;
    if (status === "REJECTED") return `${base} declined`;
    if (status === "CANCELLED") return `${base} cancelled`;
    if (callInfo?.durationSeconds && callInfo.durationSeconds > 0) {
      return `${base} · ${formatCallDuration(callInfo.durationSeconds)}`;
    }
    return base;
  })();

  const label = message.content.trim() || fallbackLabel;
  const timeLabel = formatVnDateTime(message.createdAt);

  return (
    <div
      className={`flex flex-col ${isOwn ? "items-end" : "items-start"} my-1`}
    >
      <div
        className={`max-w-[85%] sm:max-w-xs rounded-2xl border px-3.5 py-3 shadow-2xs flex items-center gap-3 ${
          isMissedOrRejected
            ? "border-red-500/30 bg-red-500/8 dark:bg-red-500/12"
            : "border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        }`}
      >
        <div
          className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
            isMissedOrRejected
              ? "bg-red-500/15 text-red-600 dark:text-red-400"
              : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {isMissedOrRejected && callType === "AUDIO" ? (
            <PhoneMissed className="h-4 w-4" />
          ) : callType === "VIDEO" ? (
            <Video className="h-4 w-4" />
          ) : (
            <Phone className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={`text-xs font-bold leading-snug ${
              isMissedOrRejected
                ? "text-red-600 dark:text-red-400"
                : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {label}
          </p>
          {timeLabel && (
            <p className="text-[10px] text-zinc-400 mt-0.5">{timeLabel}</p>
          )}
        </div>

        {onCallBack && (
          <button
            type="button"
            onClick={() => onCallBack(callType)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
              isMissedOrRejected
                ? "bg-red-500/15 hover:bg-red-500/25 text-red-600 dark:text-red-400"
                : "bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400"
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Call back</span>
          </button>
        )}
      </div>
    </div>
  );
}
