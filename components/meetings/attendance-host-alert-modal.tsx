"use client";

import { AlertTriangle, ClipboardCheck, ShieldAlert, X } from "lucide-react";
import type { MeetingAttendanceHostAlert } from "@/types/meeting-attendance";

interface AttendanceHostAlertModalProps {
  alert: MeetingAttendanceHostAlert | null;
  onDismiss: () => void;
  onOpenAttendance: () => void;
}

export default function AttendanceHostAlertModal({
  alert,
  onDismiss,
  onOpenAttendance,
}: AttendanceHostAlertModalProps) {
  if (!alert) return null;

  const isMismatch = alert.alertType === "IDENTITY_MISMATCH";

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Attendance violation alert"
      className="fixed inset-0 z-[125] flex items-center justify-center bg-zinc-950/65 backdrop-blur-xs p-4"
      onClick={onDismiss}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-rose-500/40 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden p-6"
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-600 via-red-500 to-amber-500" />

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            {isMismatch ? (
              <ShieldAlert className="h-6 w-6" />
            ) : (
              <AlertTriangle className="h-6 w-6" />
            )}
          </div>
          <div className="min-w-0">
            <span className="inline-flex px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10px] font-extrabold uppercase tracking-wider">
              {isMismatch ? "Identity Mismatch" : "Absence Timeout"}
            </span>
            <h3 className="text-base font-extrabold text-zinc-950 dark:text-white mt-0.5 truncate">
              {alert.userName}
            </h3>
          </div>
        </div>

        <p className="mt-3.5 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 leading-relaxed">
          {alert.message}
        </p>

        <div className="mt-3 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-semibold tabular-nums">
          {alert.absentMinutes > 0 && (
            <span>Absent: {alert.absentMinutes} min</span>
          )}
          {typeof alert.similarity === "number" && (
            <span>Similarity: {Math.round(alert.similarity * 100)}%</span>
          )}
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            className="flex-1 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold cursor-pointer"
          >
            Dismiss
          </button>
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onOpenAttendance();
            }}
            className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Open Attendance</span>
          </button>
        </div>
      </div>
    </div>
  );
}
