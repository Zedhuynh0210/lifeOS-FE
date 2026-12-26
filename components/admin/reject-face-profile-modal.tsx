"use client";

import { useState } from "react";
import { Loader2, X, XCircle } from "lucide-react";
import type { AdminFaceProfileEntry } from "@/types/face-profile";

const REJECT_PRESETS = [
  "Photo is blurry or low resolution",
  "Face is not front-facing or partially covered",
  "Poor lighting or heavy glare",
  "Multiple faces detected in frame",
] as const;

interface RejectFaceProfileModalProps {
  entry: AdminFaceProfileEntry | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

export default function RejectFaceProfileModal({
  entry,
  isSubmitting,
  onClose,
  onConfirm,
}: RejectFaceProfileModalProps) {
  const resetKey = entry?.user.id ?? "closed";
  const [prevKey, setPrevKey] = useState(resetKey);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setReason("");
    setError(null);
  }

  if (!entry) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Please provide a rejection reason so the user knows how to retake.");
      return;
    }
    setError(null);
    try {
      await onConfirm(trimmed);
    } catch {
      // Error toast already handled by hook
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Reject Face Profile"
      onClick={() => !isSubmitting && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
              <XCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-zinc-950 dark:text-white">
                Reject Face Registration
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {entry.user.name} ({entry.user.email})
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {REJECT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setReason(preset);
                  setError(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 cursor-pointer transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Rejection Reason *
            </label>
            <textarea
              rows={3}
              maxLength={250}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why the portrait could not be approved..."
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/30 resize-none"
            />
          </div>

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
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Reject Photo</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
