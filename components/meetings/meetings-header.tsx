"use client";

import { Crown, Plus, RefreshCw, Video } from "lucide-react";
import type { MeetingRoleFilter, MeetingStatus } from "@/types/meeting";

const ROLE_TABS: Array<{ id: MeetingRoleFilter; label: string }> = [
  { id: "all", label: "All Meetings" },
  { id: "host", label: "Hosting" },
  { id: "member", label: "Invited" },
];

const STATUS_FILTERS: Array<{ id: MeetingStatus | ""; label: string }> = [
  { id: "", label: "All Statuses" },
  { id: "SCHEDULED", label: "Scheduled" },
  { id: "ONGOING", label: "Ongoing" },
  { id: "ENDED", label: "Ended" },
  { id: "CANCELLED", label: "Cancelled" },
];

interface MeetingsHeaderProps {
  canHostMeeting: boolean;
  roleFilter: MeetingRoleFilter;
  statusFilter: MeetingStatus | "";
  isFetching: boolean;
  onRoleChange: (next: MeetingRoleFilter) => void;
  onStatusChange: (next: MeetingStatus | "") => void;
  onRefresh: () => void;
  onCreateClick: () => void;
}

export default function MeetingsHeader({
  canHostMeeting,
  roleFilter,
  statusFilter,
  isFetching,
  onRoleChange,
  onStatusChange,
  onRefresh,
  onCreateClick,
}: MeetingsHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-6 shadow-xs">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <Video className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
              Meetings
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              Schedule group meetings, RSVP to invitations, and sync action
              items directly to Kanban & Calendar.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isFetching}
            onClick={onRefresh}
            title="Refresh meetings"
            aria-label="Refresh meetings"
            className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={onCreateClick}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Meeting</span>
            {!canHostMeeting && (
              <span className="ml-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white/20 text-[9px] font-extrabold uppercase tracking-wider">
                <Crown className="h-2.5 w-2.5" />
                PRO
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/80 border border-zinc-200/70 dark:border-zinc-800 w-fit max-w-full overflow-x-auto">
          {ROLE_TABS.map((tab) => {
            const active = roleFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onRoleChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-2xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st.id;
            return (
              <button
                key={st.id || "all-status"}
                type="button"
                onClick={() => onStatusChange(st.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "border-indigo-500/40 bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                    : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
