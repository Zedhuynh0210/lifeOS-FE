"use client";

import { Flame, Plus, RefreshCw } from "lucide-react";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import { Button } from "@/components/ui/button";

interface HabitsHeaderProps {
  completedCount: number;
  totalActiveCount: number;
  isFetching?: boolean;
  onRefresh: () => void;
  onCreateHabit: () => void;
}

export default function HabitsHeader({
  completedCount,
  totalActiveCount,
  isFetching = false,
  onRefresh,
  onCreateHabit,
}: HabitsHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-xl border bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 shrink-0">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Habits
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-300">
              {completedCount}/{totalActiveCount}
            </span>
            <ActiveDateBadge />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Build daily momentum — check in, protect your streaks, and review weekly consistency.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          aria-label="Refresh habits"
          title="Refresh"
          className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </button>

        <Button
          type="button"
          onClick={onCreateHabit}
          className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Habit</span>
        </Button>
      </div>
    </div>
  );
}
