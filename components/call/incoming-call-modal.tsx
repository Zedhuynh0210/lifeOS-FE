"use client";

import { Loader2, Phone, PhoneOff, Video } from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import type { IncomingCallData } from "@/types/call";

interface IncomingCallModalProps {
  incomingCall: IncomingCallData;
  isBusy: boolean;
  onAccept: () => void;
  onReject: () => void;
}

export default function IncomingCallModal({
  incomingCall,
  isBusy,
  onAccept,
  onReject,
}: IncomingCallModalProps) {
  const isVideo = incomingCall.callType === "VIDEO";
  const callerName = incomingCall.caller.name || "Someone";
  const subtitle =
    incomingCall.conversationName &&
    incomingCall.conversationName !== callerName
      ? `${isVideo ? "Incoming video call" : "Incoming voice call"} · ${incomingCall.conversationName}`
      : isVideo
        ? "Incoming video call..."
        : "Incoming voice call...";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Incoming call"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-zinc-950/70 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-sm rounded-3xl border border-zinc-200/20 dark:border-zinc-700/60 bg-white dark:bg-zinc-900 shadow-2xl p-6 flex flex-col items-center text-center gap-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold uppercase tracking-wider">
          {isVideo ? (
            <Video className="h-3.5 w-3.5" />
          ) : (
            <Phone className="h-3.5 w-3.5" />
          )}
          <span>{isVideo ? "Video Call" : "Voice Call"}</span>
        </div>

        <div className="relative flex items-center justify-center">
          <span className="absolute h-24 w-24 rounded-full bg-emerald-500/20 animate-ping" />
          <div className="relative rounded-full p-1 ring-2 ring-emerald-500/50 bg-white dark:bg-zinc-900">
            <UserAvatar
              userId={incomingCall.caller.id}
              name={callerName}
              avatar={incomingCall.caller.avatar}
              showPresence={false}
              size="lg"
            />
          </div>
        </div>

        <div className="space-y-1 min-w-0 max-w-full">
          <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white truncate">
            {callerName}
          </h3>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {subtitle}
          </p>
        </div>

        <div className="w-full flex items-center justify-center gap-6 pt-1">
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={onReject}
              aria-label="Decline call"
              className="h-14 w-14 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer disabled:opacity-60"
            >
              <PhoneOff className="h-6 w-6" />
            </button>
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Decline
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={onAccept}
              aria-label="Answer call"
              className="h-14 w-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer disabled:opacity-60"
            >
              {isBusy ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : isVideo ? (
                <Video className="h-6 w-6" />
              ) : (
                <Phone className="h-6 w-6" />
              )}
            </button>
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Answer
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
