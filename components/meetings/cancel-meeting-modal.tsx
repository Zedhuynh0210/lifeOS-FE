"use client";

import { useEffect } from "react";
import { AlertTriangle, Loader2, X, XCircle } from "lucide-react";
import type { MeetingItem } from "@/types/meeting";

interface CancelMeetingModalProps {
  meeting: MeetingItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CancelMeetingModal({
  meeting,
  isSubmitting,
  onClose,
  onConfirm,
}: CancelMeetingModalProps) {
  useEffect(() => {
    if (!meeting) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [meeting, isSubmitting, onClose]);

  if (!meeting) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-meeting-modal-title"
      onClick={() => !isSubmitting && onClose()}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/65 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden p-6"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-red-500 to-orange-500" />

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="h-12 w-12 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>

          <h2
            id="cancel-meeting-modal-title"
            className="mt-4 text-lg font-extrabold text-zinc-950 dark:text-white"
          >
            Cancel Meeting
          </h2>

          <p className="mt-1 text-xs font-bold text-rose-600 dark:text-rose-400 truncate max-w-full">
            {meeting.title}
          </p>

          <p className="mt-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Are you sure you want to cancel this meeting? All invited
            participants will be notified.
          </p>

          <div className="mt-6 w-full flex items-center gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="flex-1 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Keep Meeting
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onConfirm}
              className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              <span>{isSubmitting ? "Cancelling..." : "Cancel Meeting"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
