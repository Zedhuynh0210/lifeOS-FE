"use client";

import { UserX } from "lucide-react";
import type { MeetingKickedNotice } from "@/store/meeting-realtime-store";

interface KickedNoticeModalProps {
  notice: MeetingKickedNotice | null;
  onClose: () => void;
}

export default function KickedNoticeModal({
  notice,
  onClose,
}: KickedNoticeModalProps) {
  if (!notice) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Removed from meeting"
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden p-6 text-center"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-red-500 to-orange-500" />

        <div className="h-12 w-12 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <UserX className="h-6 w-6" />
        </div>

        <h2 className="mt-4 text-lg font-extrabold text-zinc-950 dark:text-white">
          Removed from Meeting
        </h2>

        <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {notice.byHostName || "The Host"} has removed you from this meeting
          room.
        </p>

        {notice.reason && (
          <div className="mt-3 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
            Reason: {notice.reason}
          </div>
        )}

        {notice.banFromRejoin && (
          <p className="mt-2.5 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            Rejoining this meeting has been disabled for your account.
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
