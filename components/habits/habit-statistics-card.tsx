"use client";

import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Flame,
  Loader2,
  XCircle,
} from "lucide-react";
import type { HabitItem, HabitStatistics } from "@/types/habit";

interface HabitStatisticsCardProps {
  habit: HabitItem;
  statistics: HabitStatistics | null;
  totalCheckIns: number;
  isLoading: boolean;
  color: string;
}

export default function HabitStatisticsCard({
  habit,
  statistics,
  totalCheckIns,
  isLoading,
  color,
}: HabitStatisticsCardProps) {
  const currentStreak = statistics?.currentStreak ?? habit.currentStreak;
  const longestStreak = statistics?.longestStreak ?? habit.longestStreak;
  const windowStats = statistics?.statistics;
  const streakUnit =
    statistics?.streakUnit ?? (habit.frequency === "WEEKLY" ? "weeks" : "days");
  const periodUnit =
    windowStats?.periodUnit ??
    ((windowStats?.windowType ?? habit.frequency) === "WEEKLY"
      ? "weeks"
      : "days");
  const isWeekly = periodUnit === "weeks";
  const streakShort = streakUnit === "weeks" ? "w" : "d";
  const unitSingular = isWeekly ? "week" : "day";
  const unitPlural = isWeekly ? "weeks" : "days";
  const total = windowStats?.total ?? (isWeekly ? 4 : 30);
  const completed = windowStats?.completed ?? 0;
  const missed = windowStats?.missed ?? Math.max(0, total - completed);
  const rate = statistics?.completionRate ?? windowStats?.rate ?? 0;

  const windowTitle = isWeekly
    ? `${total}-Week Performance`
    : `${total}-Day Performance`;
  const barColor = rate >= 80 ? "#10b981" : rate >= 50 ? color : "#f59e0b";
  const currentPeriod = statistics?.currentPeriodProgress ?? null;
  const periodLabel =
    currentPeriod?.period === "this_week"
      ? "This Week's Progress"
      : "Today's Progress";

  return (
    <div className="flex flex-col gap-3">
      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 text-center">
          <Flame className="h-4 w-4 text-amber-500 mx-auto mb-1" />
          <p className="text-lg font-extrabold text-zinc-900 dark:text-white">
            {currentStreak}
            {streakShort}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Current Streak
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 text-center">
          <Award className="h-4 w-4 text-indigo-500 mx-auto mb-1" />
          <p className="text-lg font-extrabold text-zinc-900 dark:text-white">
            {longestStreak}
            {streakShort}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Longest Streak
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 text-center">
          <Calendar className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
          <p className="text-lg font-extrabold text-zinc-900 dark:text-white">
            {totalCheckIns}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Total Check-ins
          </p>
        </div>
      </div>

      {/* Current Period Progress (Today / This Week) */}
      {currentPeriod && (
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-zinc-700 dark:text-zinc-300">
              {periodLabel}
            </span>
            <span style={{ color: currentPeriod.isCompleted ? "#10b981" : color }}>
              {currentPeriod.count} / {currentPeriod.targetCount} ({currentPeriod.percentage}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-200/80 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${currentPeriod.percentage}%`,
                backgroundColor: currentPeriod.isCompleted ? "#10b981" : color,
              }}
            />
          </div>
        </div>
      )}

      {/* 30-Day / 4-Week Performance Analytics */}
      <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
            <BarChart3 className="h-3.5 w-3.5 text-indigo-500" />
            {windowTitle}
          </span>
          {isLoading ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400">
              <Loader2 className="h-3 w-3 animate-spin text-indigo-500" />
              Loading...
            </span>
          ) : (
            <span
              className="px-2 py-0.5 rounded-md text-xs font-extrabold border"
              style={{
                backgroundColor: `${barColor}18`,
                borderColor: `${barColor}35`,
                color: barColor,
              }}
            >
              {completed}/{total} {total === 1 ? unitSingular : unitPlural} · {rate}%
            </span>
          )}
        </div>

        <div className="h-2 w-full rounded-full bg-zinc-200/80 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: isLoading ? "0%" : `${rate}%`,
              backgroundColor: barColor,
            }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
          <div className="rounded-lg bg-white/80 dark:bg-zinc-900/70 border border-zinc-200/60 dark:border-zinc-800/80 px-2.5 py-2">
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{completed}</span>
            </div>
            <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 mt-0.5">
              Completed
            </p>
          </div>
          <div className="rounded-lg bg-white/80 dark:bg-zinc-900/70 border border-zinc-200/60 dark:border-zinc-800/80 px-2.5 py-2">
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-rose-600 dark:text-rose-400">
              <XCircle className="h-3.5 w-3.5" />
              <span>{missed}</span>
            </div>
            <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 mt-0.5">
              Missed
            </p>
          </div>
          <div className="rounded-lg bg-white/80 dark:bg-zinc-900/70 border border-zinc-200/60 dark:border-zinc-800/80 px-2.5 py-2">
            <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
              {total}{" "}
              <span className="font-semibold text-zinc-400">
                {total === 1 ? unitSingular : unitPlural}
              </span>
            </p>
            <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 mt-0.5">
              Window
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
