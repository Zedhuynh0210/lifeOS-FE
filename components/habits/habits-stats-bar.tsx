"use client";

import { motion } from "framer-motion";
import { Award, CheckCircle2, Flame, Sparkles } from "lucide-react";
import type { HabitOverviewStats } from "@/types/habit";

interface HabitsStatsBarProps {
  stats: HabitOverviewStats;
}

export default function HabitsStatsBar({ stats }: HabitsStatsBarProps) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (stats.completionRate / 100) * circumference;
  const isAllDone =
    stats.totalActiveCount > 0 &&
    stats.completedCount === stats.totalActiveCount;
  const streakUnitLabel =
    stats.streakUnit === "weeks"
      ? stats.bestCurrentStreak === 1
        ? "week"
        : "weeks"
      : stats.bestCurrentStreak === 1
        ? "day"
        : "days";
  const streakShort = stats.streakUnit === "weeks" ? "w" : "d";
  const hasBreakdown = stats.dailyTotalCount > 0 || stats.weeklyTotalCount > 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 h-full">
      {/* 1. Daily Progress Ring */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-4 flex items-center gap-4 transition-colors ${
          isAllDone
            ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]"
            : "border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70"
        }`}
      >
        <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="5.5"
              className="text-zinc-200/90 dark:text-zinc-800"
            />
            <motion.circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset: strokeOffset }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className={
                isAllDone
                  ? "text-emerald-500"
                  : "text-indigo-600 dark:text-indigo-400"
              }
            />
          </svg>
          <span className="absolute text-xs font-extrabold text-zinc-900 dark:text-white">
            {stats.completionRate}%
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Habit Progress
          </p>
          <p className="text-xl font-extrabold text-zinc-900 dark:text-white mt-0.5">
            {stats.completedCount}{" "}
            <span className="text-sm font-semibold text-zinc-400">
              / {stats.totalActiveCount}
            </span>
          </p>
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
            {hasBreakdown
              ? `Daily: ${stats.dailyCompletedCount}/${stats.dailyTotalCount} · Weekly: ${stats.weeklyCompletedCount}/${stats.weeklyTotalCount}`
              : isAllDone
                ? "Perfect day achieved!"
                : `${stats.remainingCount} left to check in`}
          </p>
        </div>
      </div>

      {/* 2. Best Active Streak */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex items-center gap-3.5">
        <div className="h-12 w-12 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-500 flex items-center justify-center shrink-0">
          <Flame className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Active Streak
          </p>
          <p className="text-xl font-extrabold text-zinc-900 dark:text-white mt-0.5">
            {stats.bestCurrentStreak}{" "}
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {streakUnitLabel}
            </span>
          </p>
          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5 truncate max-w-full">
            <Award className="h-3 w-3 text-amber-500 shrink-0" />
            <span className="truncate">
              {stats.habitWithBestStreak
                ? `${stats.habitWithBestStreak} · Best ${stats.bestLongestStreak}${streakShort}`
                : `Best record: ${stats.bestLongestStreak}${streakShort}`}
            </span>
          </p>
        </div>
      </div>

      {/* 3. 7-Day Rhythm Mini Chart */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            7-Day Rhythm
          </p>
          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
            Last 7 days
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 items-end h-12 pt-1">
          {stats.weeklyPoints.map((pt) => {
            const hasSplit =
              typeof pt.dailyCompleted === "number" ||
              typeof pt.weeklyCompleted === "number";
            const tooltip = hasSplit
              ? `${pt.dayLabel} (${pt.dateKey}): ${pt.completed} completed (Daily: ${pt.dailyCompleted ?? 0} · Weekly: ${pt.weeklyCompleted ?? 0})`
              : `${pt.dayLabel} (${pt.dateKey}): ${pt.completed}/${pt.total} (${pt.percent}%)`;
            return (
              <div
                key={pt.dateKey}
                title={tooltip}
                className="flex flex-col items-center gap-1 h-full justify-end"
              >
              <div className="w-full h-8 rounded-md bg-zinc-100 dark:bg-zinc-800/80 overflow-hidden flex items-end">
                <motion.div
                  initial={false}
                  animate={{ height: `${Math.max(pt.percent, pt.completed > 0 ? 18 : 0)}%` }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className={`w-full rounded-md ${
                    pt.isSelected
                      ? "bg-indigo-600 dark:bg-indigo-400"
                      : pt.percent === 100
                        ? "bg-emerald-500/85"
                        : "bg-indigo-500/55 dark:bg-indigo-500/50"
                  }`}
                />
              </div>
              <span
                className={`text-[9px] font-bold ${
                  pt.isSelected
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {pt.dayLabel.slice(0, 2)}
              </span>
            </div>
            );
          })}
        </div>
      </div>

      {/* 4. Focus Queue Summary */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex items-center gap-3.5">
        <div
          className={`h-12 w-12 rounded-xl border flex items-center justify-center shrink-0 ${
            isAllDone
              ? "bg-emerald-500/12 border-emerald-500/25 text-emerald-500"
              : "bg-violet-500/12 border-violet-500/25 text-violet-500"
          }`}
        >
          {isAllDone ? (
            <CheckCircle2 className="h-6 w-6" />
          ) : (
            <Sparkles className="h-6 w-6" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Status
          </p>
          <p className="text-xl font-extrabold text-zinc-900 dark:text-white mt-0.5">
            {stats.totalActiveCount}{" "}
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              active
            </span>
          </p>
          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
            {stats.pausedCount > 0
              ? `${stats.pausedCount} paused of ${stats.totalHabitsCount ?? stats.totalActiveCount + stats.pausedCount}`
              : `${stats.totalHabitsCount ?? stats.totalActiveCount} total · All active`}
          </p>
        </div>
      </div>
    </div>
  );
}
