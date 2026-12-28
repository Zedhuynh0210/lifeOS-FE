"use client";

import {
  AlertTriangle,
  ClipboardCheck,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import MeetingAttendanceSettingsBox from "@/components/meetings/meeting-attendance-settings";
import MeetingFaceRosterGrid from "@/components/meetings/meeting-face-roster-grid";
import type { UseMeetingAttendanceReturn } from "@/hooks/meetings/use-meeting-attendance";
import type { AttendanceRecordStatus } from "@/types/meeting-attendance";

const RECORD_STATUS_META: Record<
  AttendanceRecordStatus,
  { label: string; dot: string; badge: string }
> = {
  PRESENT: {
    label: "Present",
    dot: "bg-emerald-400",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  ABSENT: {
    label: "No Face",
    dot: "bg-amber-400",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  CAMERA_OFF: {
    label: "Cam Off",
    dot: "bg-zinc-400",
    badge: "bg-zinc-700/70 text-zinc-300 border-zinc-600",
  },
  WRONG_PERSON: {
    label: "Wrong Face!",
    dot: "bg-rose-500",
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/40",
  },
  LEFT: {
    label: "Left",
    dot: "bg-zinc-500",
    badge: "bg-zinc-800 text-zinc-400 border-zinc-700",
  },
};

interface MeetingAttendancePanelProps {
  isHost: boolean;
  attendanceState: UseMeetingAttendanceReturn;
  onClose: () => void;
}

export default function MeetingAttendancePanel({
  isHost,
  attendanceState,
  onClose,
}: MeetingAttendancePanelProps) {
  const {
    settings,
    faceRoster,
    records,
    isLoading,
    isFetching,
    refetch,
    isUpdatingSettings,
    thresholdInput,
    setThresholdInput,
    handleToggleEnabled,
    handleToggleRequireApprovedFace,
    handleSaveThreshold,
    previewPhoto,
    openPreviewPhoto,
    closePreviewPhoto,
  } = attendanceState;

  return (
    <aside
      aria-label="AI Attendance panel"
      className="absolute inset-0 sm:static z-30 w-full sm:w-84 shrink-0 border-l border-zinc-800 bg-zinc-900/95 text-zinc-100 flex flex-col h-full overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-emerald-400" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            AI Attendance
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={isFetching}
            onClick={refetch}
            aria-label="Refresh attendance"
            className="h-7 w-7 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 flex items-center justify-center cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="h-7 w-7 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
        {isHost && (
          <MeetingAttendanceSettingsBox
            settings={settings}
            thresholdInput={thresholdInput}
            isUpdating={isUpdatingSettings}
            onThresholdChange={setThresholdInput}
            onToggleEnabled={() => void handleToggleEnabled()}
            onToggleRequireApprovedFace={() =>
              void handleToggleRequireApprovedFace()
            }
            onSaveThreshold={() => void handleSaveThreshold()}
          />
        )}

        {!isHost && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-[11px] text-zinc-300 space-y-1">
            <p className="font-bold text-white">
              Status:{" "}
              <span
                className={
                  settings.enabled ? "text-emerald-400" : "text-zinc-400"
                }
              >
                {settings.enabled ? "AI Monitoring Active" : "Not Enabled"}
              </span>
            </p>
            <p className="text-zinc-400">
              Keep your camera on and face visible. Absence threshold:{" "}
              <span className="font-bold text-zinc-200">
                {settings.absenceThresholdMinutes} min
              </span>
              .
            </p>
          </div>
        )}

        {isHost && (
          <MeetingFaceRosterGrid
            roster={faceRoster}
            onPreviewPhoto={openPreviewPhoto}
          />
        )}

        {/* Realtime Attendance Records */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Live Attendance ({records.length})
          </p>

          {isLoading ? (
            <div className="py-8 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            </div>
          ) : records.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">
              No attendance heartbeats recorded yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {records.map((rec) => {
                const meta = RECORD_STATUS_META[rec.status];
                return (
                  <li
                    key={rec.userId}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        {rec.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${meta.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                        <span>{meta.label}</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 tabular-nums">
                        <span>Attendance: {rec.attendanceRate}%</span>
                        <span>
                          {rec.totalPresentChecks}/{rec.totalChecks} checks
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            rec.attendanceRate >= 80
                              ? "bg-emerald-500"
                              : rec.attendanceRate >= 50
                                ? "bg-amber-500"
                                : "bg-rose-500"
                          }`}
                          style={{ width: `${rec.attendanceRate}%` }}
                        />
                      </div>
                    </div>

                    {(rec.currentAbsentMinutes > 0 || rec.warningsCount > 0) && (
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold">
                        {rec.currentAbsentMinutes > 0 ? (
                          <span className="text-amber-300 tabular-nums">
                            Absent: {rec.currentAbsentMinutes} min
                          </span>
                        ) : (
                          <span />
                        )}
                        {rec.warningsCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-rose-400 tabular-nums">
                            <AlertTriangle className="h-3 w-3" />
                            {rec.warningsCount} warning
                            {rec.warningsCount === 1 ? "" : "s"}
                          </span>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closePreviewPhoto}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl"
          >
            <div className="px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-bold text-white truncate">
                {previewPhoto.name}
              </span>
              <button
                type="button"
                onClick={closePreviewPhoto}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewPhoto.url}
              alt={previewPhoto.name}
              className="w-full max-h-[65vh] object-contain bg-black"
            />
          </div>
        </div>
      )}
    </aside>
  );
}
