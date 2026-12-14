"use client";

import { CheckCircle2, Clock, History, Loader2 } from "lucide-react";
import { formatVnDateKeyToDisplay, formatVnDateTime } from "@/lib/date";
import type { HabitLogItem } from "@/types/habit";

interface HabitLogHistoryListProps {
  logs: HabitLogItem[];
  isLoading: boolean;
  color: string;
}

const MAX_RECENT_LOGS = 8;

export default function HabitLogHistoryList({
  logs,
  isLoading,
  color,
}: HabitLogHistoryListProps) {
  const recentLogs = logs.slice(0, MAX_RECENT_LOGS);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
          <History className="h-3.5 w-3.5 text-zinc-400" />
          Check-in History
        </span>
        {!isLoading && logs.length > 0 && (
          <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
            Showing {recentLogs.length} of {logs.length}
          </span>
        )}
      </div>

      <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-5 text-xs text-zinc-500 dark:text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
            Loading check-in history...
          </div>
        ) : recentLogs.length === 0 ? (
          <div className="py-5 text-center text-xs text-zinc-400 dark:text-zinc-500">
            No check-in history recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200/60 dark:divide-zinc-800/70 max-h-44 overflow-y-auto custom-scrollbar">
            {recentLogs.map((log) => {
              const dateLabel =
                formatVnDateKeyToDisplay(log.dateKey) || log.dateKey;
              const timeLabel = formatVnDateTime(
                log.completedAt || log.checkinDate
              );

              return (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color }}
                    />
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 truncate">
                      {dateLabel}
                    </span>
                  </div>
                  {timeLabel && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500 shrink-0">
                      <Clock className="h-3 w-3" />
                      {timeLabel}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
