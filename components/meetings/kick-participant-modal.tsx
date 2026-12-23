"use client";

import { useState } from "react";
import { Loader2, UserX, X } from "lucide-react";
import type { MeetingParticipant } from "@/types/meeting";

interface KickParticipantModalProps {
  participant: MeetingParticipant | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (banFromRejoin: boolean, reason: string) => void;
}

export default function KickParticipantModal({
  participant,
  isSubmitting,
  onClose,
  onConfirm,
}: KickParticipantModalProps) {
  const resetKey = participant?.userId ?? "closed";
  const [prevKey, setPrevKey] = useState(resetKey);
  const [banFromRejoin, setBanFromRejoin] = useState(true);
  const [reason, setReason] = useState("");

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setBanFromRejoin(true);
    setReason("");
  }

  if (!participant) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Remove participant"
      onClick={() => !isSubmitting && onClose()}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
              <UserX className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-zinc-950 dark:text-white">
                Remove Participant
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                Remove <span className="font-bold">{participant.user.name}</span>{" "}
                from this meeting?
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Reason (Optional)
          </label>
          <input
            type="text"
            maxLength={180}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Disrupting the meeting"
            className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/30"
          />
        </div>

        <label className="flex items-start gap-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={banFromRejoin}
            onChange={(e) => setBanFromRejoin(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-rose-600 cursor-pointer"
          />
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Prevent from rejoining
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Blocked participants cannot re-enter this meeting room.
            </p>
          </div>
        </label>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-9 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm(banFromRejoin, reason)}
            className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
