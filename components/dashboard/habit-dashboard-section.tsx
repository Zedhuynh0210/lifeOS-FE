"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Clock,
  Flame,
  History,
  RefreshCw,
} from "lucide-react";
import HabitIcon from "@/components/habits/habit-icon";
import { formatVnDateTime } from "@/lib/date";
import type { WeeklyCompletionBar } from "@/hooks/dashboard/dashboard-metrics";
import type { HabitDashboardData } from "@/types/habit";

interface HabitDashboardSectionProps {
  dashboard?: HabitDashboardData;
  weeklyCompletions: WeeklyCompletionBar[];
  isLoading: boolean;
  isFetching: boolean;
  onRefresh: () => void;
}

export default function HabitDashboardSection({
  dashboard,
  weeklyCompletions,
  isLoading,
  isFetching,
  onRefresh,
}: HabitDashboardSectionProps) {
  const daily = dashboard?.dailyProgress ?? { total: 0, completed: 0, percentage: 0 };
  const dailyGroup = dashboard?.daily;
  const weeklyGroup = dashboard?.weekly;
  const streaks = dashboard?.streaks ?? {
    bestCurrentStreak: 0,
    bestLongestStreak: 0,
    habitWithBestStreak: null,
    streakUnit: "days" as const,
  };
  const streakShort = streaks.streakUnit === "weeks" ? "w" : "d";
  const streakUnitLabel =
    streaks.streakUnit === "weeks"
      ? streaks.bestCurrentStreak === 1
        ? "week"
        : "weeks"
      : streaks.bestCurrentStreak === 1
        ? "day"
        : "days";
  const recentLogs = dashboard?.recentLogs ?? [];
  const totalWeekly = weeklyCompletions.reduce((sum, item) => sum + item.completedCount, 0);

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (daily.percentage / 100) * circumference;

  return (
    <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Flame className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Habits Overview
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {dashboard
                ? `${dashboard.activeHabitsCount} active of ${dashboard.totalHabitsCount} habits`
                : "Daily completion rate, streaks, and recent check-ins"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="Refresh habits overview"
            className="h-8 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <Link
            href="/habits"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            Open Habits
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="h-40 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Today's Completion + Streak */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 p-4 flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="5.5" className="text-zinc-200 dark:text-zinc-800" />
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
                    className={daily.percentage === 100 ? "text-emerald-500" : "text-amber-500"}
                  />
                </svg>
                <span className="absolute text-xs font-extrabold text-zinc-900 dark:text-white">
                  {daily.percentage}%
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Today&apos;s Progress
                </p>
                <p className="text-xl font-extrabold text-zinc-900 dark:text-white mt-0.5">
                  {daily.completed}{" "}
                  <span className="text-sm font-semibold text-zinc-400">
                    / {daily.total}
                  </span>
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {dailyGroup || weeklyGroup
                    ? `Daily: ${dailyGroup?.completed ?? 0}/${dailyGroup?.total ?? 0} · Weekly: ${weeklyGroup?.completed ?? 0}/${weeklyGroup?.total ?? 0}`
                    : "Active habits completed"}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Top Streak
                </p>
                <p className="text-lg font-extrabold text-zinc-900 dark:text-white mt-0.5">
                  {streaks.bestCurrentStreak}{" "}
                  <span className="text-xs font-semibold text-zinc-400">
                    {streakUnitLabel}
                  </span>
                </p>
                <p className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-full">
                  <Award className="h-3 w-3 text-amber-500 shrink-0" />
                  <span className="truncate">
                    {streaks.habitWithBestStreak
                      ? `${streaks.habitWithBestStreak} · Best ${streaks.bestLongestStreak}${streakShort}`
                      : `Longest: ${streaks.bestLongestStreak}${streakShort}`}
                  </span>
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-500/12 border border-amber-500/25 text-amber-500 flex items-center justify-center shrink-0">
                <Flame className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Center: 7-Day Completions Chart */}
          <div className="lg:col-span-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                <BarChart3 className="h-3.5 w-3.5 text-indigo-500" />
                Last 7 Days
              </span>
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                {totalWeekly} check-ins
              </span>
            </div>

            {weeklyCompletions.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs text-zinc-400 py-8">
                No check-in data yet
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
                {weeklyCompletions.map((bar) => {
                  const hasSplit =
                    typeof bar.dailyCompletedCount === "number" ||
                    typeof bar.weeklyCompletedCount === "number";
                  const barTitle = hasSplit
                    ? `${bar.dayName} (${bar.formattedDate}): ${bar.completedCount} completed (Daily: ${bar.dailyCompletedCount ?? 0} · Weekly: ${bar.weeklyCompletedCount ?? 0})`
                    : `${bar.dayName} (${bar.formattedDate}): ${bar.completedCount} completed`;
                  return (
                    <div
                      key={bar.date}
                      title={barTitle}
                      className="flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                        {bar.completedCount}
                      </span>
                      <div className="w-full h-16 rounded-md bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden flex items-end">
                        <motion.div
                          initial={false}
                          animate={{
                            height: `${Math.max(bar.heightPercent, bar.completedCount > 0 ? 18 : 0)}%`,
                          }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                          className={`w-full rounded-md ${
                            bar.isPeak
                              ? "bg-amber-500"
                              : "bg-indigo-500/70 dark:bg-indigo-400/70"
                          }`}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
                        {bar.shortDay}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Recent Check-in Logs */}
          <div className="lg:col-span-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                <History className="h-3.5 w-3.5 text-emerald-500" />
                Recent Check-ins
              </span>
              <span className="text-[11px] font-medium text-zinc-400">
                {recentLogs.length}
              </span>
            </div>

            {recentLogs.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-xs text-zinc-400 py-8">
                No recent habit logs yet
              </div>
            ) : (
              <ul className="flex flex-col gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-0.5">
                {recentLogs.slice(0, 5).map((log) => {
                  const color = log.habitColor || "#6366f1";
                  const timeLabel = formatVnDateTime(
                    log.completedAt || log.checkinDate
                  );
                  return (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-2.5 rounded-lg bg-white/90 dark:bg-zinc-900/80 border border-zinc-200/60 dark:border-zinc-800/80 px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden"
                          style={{
                            backgroundColor: `${color}16`,
                            borderColor: `${color}35`,
                            color,
                          }}
                        >
                          <HabitIcon
                            icon={log.habitIcon}
                            alt={log.habitName}
                            className="h-3.5 w-3.5"
                          />
                        </div>
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                          {log.habitName}
                        </span>
                      </div>
                      {timeLabel && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-400 shrink-0">
                          <Clock className="h-2.5 w-2.5" />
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
      )}
    </section>
  );
}
