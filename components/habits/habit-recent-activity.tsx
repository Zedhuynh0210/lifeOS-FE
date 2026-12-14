"use client";

import { Clock, History } from "lucide-react";
import HabitIcon from "@/components/habits/habit-icon";
import { formatVnDateTime } from "@/lib/date";
import type { HabitDashboardRecentLog } from "@/types/habit";

interface HabitRecentActivityProps {
  logs: HabitDashboardRecentLog[];
  onSelectHabitById: (habitId: string) => void;
}

export default function HabitRecentActivity({
  logs,
  onSelectHabitById,
}: HabitRecentActivityProps) {
  if (logs.length === 0) return null;

  return (
    <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Recent Check-ins
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Latest habit completions across your workspace
            </p>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
          {logs.length} recent
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {logs.slice(0, 6).map((log) => {
          const color = log.habitColor || "#6366f1";
          const timeLabel = formatVnDateTime(log.completedAt || log.checkinDate);

          return (
            <button
              key={log.id}
              type="button"
              onClick={() => onSelectHabitById(log.habitId)}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 hover:border-indigo-500/40 hover:bg-white dark:hover:bg-zinc-900 transition-all text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden"
                  style={{
                    backgroundColor: `${color}16`,
                    borderColor: `${color}35`,
                    color,
                  }}
                >
                  <HabitIcon
                    icon={log.habitIcon}
                    alt={log.habitName}
                    className="h-4 w-4"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    {log.habitName}
                  </p>
                  {timeLabel && (
                    <p className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                      <Clock className="h-2.5 w-2.5" />
                      {timeLabel}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
