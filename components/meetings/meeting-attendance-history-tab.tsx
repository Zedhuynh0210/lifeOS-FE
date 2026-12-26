"use client";

import {
  AlertTriangle,
  ClipboardCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useMeetingAttendance } from "@/hooks/meetings/use-meeting-attendance";
import type { FaceProfileStatus } from "@/types/face-profile";
import type {
  AttendanceRecordStatus,
  MeetingAttendanceSettings,
} from "@/types/meeting-attendance";

const RECORD_META: Record<
  AttendanceRecordStatus,
  { label: string; badge: string }
> = {
  PRESENT: {
    label: "Present",
    badge:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  ABSENT: {
    label: "Face Not Detected",
    badge:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  CAMERA_OFF: {
    label: "Camera Off",
    badge:
      "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700",
  },
  WRONG_PERSON: {
    label: "Wrong Person!",
    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  },
  LEFT: {
    label: "Left",
    badge:
      "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700",
  },
};

const FACE_STYLE: Record<FaceProfileStatus, string> = {
  APPROVED:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  PENDING:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  REJECTED:
    "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  NONE: "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700",
};

interface MeetingAttendanceHistoryTabProps {
  meetingId: string;
  isHost: boolean;
  fallbackSettings?: MeetingAttendanceSettings;
}

export default function MeetingAttendanceHistoryTab({
  meetingId,
  isHost,
  fallbackSettings,
}: MeetingAttendanceHistoryTabProps) {
  const { settings, faceRoster, records, isLoading, isFetching, refetch } =
    useMeetingAttendance(meetingId, fallbackSettings);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-sm font-extrabold text-zinc-950 dark:text-white flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-emerald-500" />
            <span>AI Attendance Report</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            AI Attendance:{" "}
            <span className="font-bold text-zinc-800 dark:text-zinc-200">
              {settings.enabled ? "Enabled" : "Disabled"}
            </span>{" "}
            · Absence threshold:{" "}
            <span className="font-bold text-zinc-800 dark:text-zinc-200">
              {settings.absenceThresholdMinutes} min
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={isFetching}
          onClick={refetch}
          className="h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </button>
      </div>

      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Loading attendance report...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <section className="lg:col-span-2 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Attendance Records ({records.length})
            </h3>
            {records.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-400">
                No attendance records logged for this meeting.
              </p>
            ) : (
              <div className="space-y-2.5">
                {records.map((rec) => {
                  const meta = RECORD_META[rec.status];
                  return (
                    <div
                      key={rec.userId}
                      className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                            {rec.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                          Present: {rec.totalPresentChecks}/{rec.totalChecks}{" "}
                          checks ({rec.attendanceRate}%)
                          {rec.currentAbsentMinutes > 0
                            ? ` · Absent ${rec.currentAbsentMinutes} min`
                            : ""}
                        </p>
                      </div>

                      {rec.warningsCount > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/12 text-rose-600 dark:text-rose-400 text-xs font-bold shrink-0">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>{rec.warningsCount} alerts</span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {isHost && (
            <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Face Roster ({faceRoster.length})
              </h3>
              {faceRoster.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-400">
                  No face roster entries available.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {faceRoster.map((m) => (
                    <div
                      key={m.userId}
                      className="rounded-xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 p-2 space-y-1.5"
                    >
                      {m.facePhotoUrl ? (
                        <img
                          src={m.facePhotoUrl}
                          alt={m.name}
                          className="w-full aspect-[4/3] rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-full aspect-[4/3] rounded-lg bg-zinc-200/60 dark:bg-zinc-900 flex items-center justify-center text-[10px] text-zinc-400">
                          No photo
                        </div>
                      )}
                      <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {m.name}
                      </p>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase ${FACE_STYLE[m.faceStatus]}`}
                      >
                        {m.faceStatus}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
