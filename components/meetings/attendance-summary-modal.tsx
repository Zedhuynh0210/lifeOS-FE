"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Users,
  X,
  XCircle,
} from "lucide-react";
import type { MeetingAttendanceSummary } from "@/types/meeting-attendance";

interface AttendanceSummaryModalProps {
  summary: MeetingAttendanceSummary | null;
  onClose: () => void;
  onViewReport: (meetingId: string) => void;
}

export default function AttendanceSummaryModal({
  summary,
  onClose,
  onViewReport,
}: AttendanceSummaryModalProps) {
  if (!summary) return null;

  const stats = [
    {
      label: "Tracked",
      value: summary.totalTracked,
      icon: Users,
      tone: "text-zinc-900 dark:text-white",
    },
    {
      label: "Present",
      value: summary.presentCount,
      icon: CheckCircle2,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Late",
      value: summary.lateCount,
      icon: Clock,
      tone: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Absent",
      value: summary.absentCount,
      icon: XCircle,
      tone: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Meeting attendance summary"
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden p-6 space-y-5"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-amber-500" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close summary"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-zinc-950 dark:text-white">
              Attendance Summary
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {summary.meetingTitle || "Meeting ended — final AI attendance report"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-3 text-center"
              >
                <Icon className={`h-4 w-4 mx-auto mb-1 ${item.tone}`} />
                <p className={`text-lg font-black tabular-nums ${item.tone}`}>
                  {item.value}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>

        {summary.totalAlerts > 0 && (
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Total AI alerts triggered: {summary.totalAlerts}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewReport(summary.meetingId);
            }}
            className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
