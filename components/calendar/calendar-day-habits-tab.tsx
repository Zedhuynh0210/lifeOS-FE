"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Trophy,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import type { CalendarHabitItem } from "@/types/calendar";

interface CalendarDayHabitsTabProps {
  habits: CalendarHabitItem[];
  habitsCompleted: number;
  habitsTotal: number;
  isLoading: boolean;
  showPageLink?: boolean;
}

export default function CalendarDayHabitsTab({
  habits,
  habitsCompleted,
  habitsTotal,
  isLoading,
  showPageLink = true,
}: CalendarDayHabitsTabProps) {
  const progress =
    habitsTotal > 0 ? Math.round((habitsCompleted / habitsTotal) * 100) : 0;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Flame className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">
              Daily habit progress: {habitsCompleted}/{habitsTotal} ({progress}%)
            </p>
            <div className="w-48 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden mt-1.5">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {showPageLink && (
          <Link
            href="/habits"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition-colors"
          >
            <span>Open Habits</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {habits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-12 text-center">
          <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            No habits scheduled for this day.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {habits.map((habit) => {
            const checkedTime = formatVnDateTime(habit.checkedInAt);
            const isWeekly = habit.frequency.toUpperCase() === "WEEKLY";
            const streakUnit = isWeekly ? "w" : "d";
            const statusLabel = isWeekly
              ? habit.isWeeklyCompleted
                ? "Completed this week"
                : habit.isCheckedInToday
                  ? "Done today"
                  : `${habit.checkinCount}/${habit.targetCount} this week`
              : habit.isCheckedIn
                ? "Done"
                : "Pending";
            return (
              <div
                key={habit.id}
                className={`rounded-2xl border p-4 bg-white dark:bg-zinc-900/70 flex flex-col justify-between gap-3 transition-all ${
                  habit.isCheckedIn
                    ? "border-emerald-300/80 dark:border-emerald-500/30"
                    : "border-zinc-200/80 dark:border-zinc-800/80"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {habit.isCheckedIn ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-zinc-300 dark:text-zinc-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {habit.name}
                      </h3>
                      {habit.description && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                          {habit.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                      habit.isCheckedIn
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                      <Flame className="h-3 w-3" />
                      {habit.currentStreak}
                      {streakUnit}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Trophy className="h-3 w-3 text-zinc-400" />
                      Best {habit.longestStreak}
                      {streakUnit}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-semibold">
                      {habit.frequency}
                    </span>
                  </div>

                  {checkedTime && (
                    <span className="inline-flex items-center gap-1 text-[10px]">
                      <Clock className="h-3 w-3" />
                      {checkedTime}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
