"use client";

import { Clock, ScanFace, ShieldCheck } from "lucide-react";
import type { MeetingAttendanceSettings } from "@/types/meeting-attendance";

interface MeetingAttendanceSettingsBoxProps {
  settings: MeetingAttendanceSettings;
  thresholdInput: string;
  isUpdating: boolean;
  onThresholdChange: (value: string) => void;
  onToggleEnabled: () => void;
  onToggleRequireApprovedFace: () => void;
  onSaveThreshold: () => void;
}

export default function MeetingAttendanceSettingsBox({
  settings,
  thresholdInput,
  isUpdating,
  onThresholdChange,
  onToggleEnabled,
  onToggleRequireApprovedFace,
  onSaveThreshold,
}: MeetingAttendanceSettingsBoxProps) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
        Attendance Settings
      </p>

      <button
        type="button"
        disabled={isUpdating}
        onClick={onToggleEnabled}
        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-50"
      >
        <div className="flex items-start gap-2 min-w-0">
          <ScanFace className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-zinc-100">
              Enable AI Attendance
            </p>
            <p className="text-[10px] text-zinc-400 leading-tight">
              Verify members every 45 seconds
            </p>
          </div>
        </div>
        <span
          className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
            settings.enabled
              ? "bg-emerald-600 justify-end"
              : "bg-zinc-700 justify-start"
          }`}
        >
          <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
        </span>
      </button>

      <button
        type="button"
        disabled={isUpdating}
        onClick={onToggleRequireApprovedFace}
        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-50"
      >
        <div className="flex items-start gap-2 min-w-0">
          <ShieldCheck className="h-3.5 w-3.5 text-indigo-400 mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-zinc-100">
              Require Approved Face
            </p>
            <p className="text-[10px] text-zinc-400 leading-tight">
              Block unverified users from joining
            </p>
          </div>
        </div>
        <span
          className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
            settings.requireApprovedFace
              ? "bg-indigo-600 justify-end"
              : "bg-zinc-700 justify-start"
          }`}
        >
          <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
        </span>
      </button>

      <div className="px-3 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2">
        <label className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-200">
          <Clock className="h-3.5 w-3.5 text-amber-400" />
          <span>Absence Warning Threshold (1–60 min)</span>
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={60}
            value={thresholdInput}
            onChange={(e) => onThresholdChange(e.target.value)}
            className="w-20 h-8 px-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-bold text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
          <span className="text-[11px] text-zinc-400 flex-1">minutes</span>
          <button
            type="button"
            disabled={isUpdating}
            onClick={onSaveThreshold}
            className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
