"use client";

import { motion } from "framer-motion";
import { AlertTriangle, PieChart, RefreshCw } from "lucide-react";
import WeeklyCompletionsCard from "@/components/dashboard/weekly-completions-card";
import type {
  PriorityBreakdownItem,
  StatusBreakdownItem,
  StatusBreakdownKey,
  WeeklyCompletionBar,
} from "@/hooks/dashboard/use-dashboard-overview";
import type { TaskPriority } from "@/types/task";

const STATUS_STYLES: Record<
  StatusBreakdownKey,
  { dot: string; bg: string; text: string }
> = {
  todo: {
    dot: "bg-zinc-400",
    bg: "bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200/70 dark:border-zinc-700/60",
    text: "text-zinc-700 dark:text-zinc-200",
  },
  inProgress: {
    dot: "bg-indigo-500",
    bg: "bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200/70 dark:border-indigo-500/20",
    text: "text-indigo-700 dark:text-indigo-300",
  },
  inReview: {
    dot: "bg-amber-500",
    bg: "bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-500/20",
    text: "text-amber-700 dark:text-amber-300",
  },
  completed: {
    dot: "bg-emerald-500",
    bg: "bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/20",
    text: "text-emerald-700 dark:text-emerald-300",
  },
};

const PRIORITY_STYLES: Record<
  TaskPriority,
  { bar: string; dot: string; badge: string }
> = {
  urgent: {
    bar: "bg-rose-600",
    dot: "bg-rose-600",
    badge: "text-rose-600 dark:text-rose-400",
  },
  high: {
    bar: "bg-red-500",
    dot: "bg-red-500",
    badge: "text-red-600 dark:text-red-400",
  },
  medium: {
    bar: "bg-amber-500",
    dot: "bg-amber-500",
    badge: "text-amber-600 dark:text-amber-400",
  },
  low: {
    bar: "bg-sky-500",
    dot: "bg-sky-500",
    badge: "text-sky-600 dark:text-sky-400",
  },
};

interface TaskAnalyticsSectionProps {
  taskOverview: {
    totalTasks: number;
    completedCount: number;
    overdueCount: number;
    completionRate: number;
    completionRateDisplay: string;
  };
  statusBreakdown: StatusBreakdownItem[];
  priorityBreakdown: PriorityBreakdownItem[];
  weeklyCompletions: WeeklyCompletionBar[];
  weeklyCompletedTotal: number;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRefresh: () => void;
}

export default function TaskAnalyticsSection({
  taskOverview,
  statusBreakdown,
  priorityBreakdown,
  weeklyCompletions,
  weeklyCompletedTotal,
  isLoading,
  isFetching,
  isError,
  onRefresh,
}: TaskAnalyticsSectionProps) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (taskOverview.completionRate / 100) * circumference;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
        <div className="lg:col-span-7 h-72 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60" />
        <div className="lg:col-span-5 h-72 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Task Analytics & Priority Distribution */}
      <section className="lg:col-span-7 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <PieChart className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                Task Analytics
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Completion rate, workflow status &amp; priority mix
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {taskOverview.overdueCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-[11px] font-bold text-red-600 dark:text-red-400">
                <AlertTriangle className="h-3 w-3" />
                {taskOverview.overdueCount} Overdue
              </span>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isFetching}
              aria-label="Refresh task analytics"
              title="Refresh analytics"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {isError ? (
          <div className="py-8 flex flex-col items-center justify-center text-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Could not load task analytics right now.
            </p>
            <button
              type="button"
              onClick={onRefresh}
              className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Completion Ring */}
              <div className="relative flex items-center justify-center shrink-0">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 108 108">
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    strokeWidth="9"
                    fill="none"
                    className="stroke-zinc-100 dark:stroke-zinc-800"
                  />
                  <motion.circle
                    cx="54"
                    cy="54"
                    r={radius}
                    strokeWidth="9"
                    strokeLinecap="round"
                    fill="none"
                    className="stroke-indigo-600 dark:stroke-indigo-500"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-extrabold text-zinc-900 dark:text-white leading-none">
                    {taskOverview.completionRateDisplay}
                  </span>
                  <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mt-1">
                    {taskOverview.completedCount}/{taskOverview.totalTasks} done
                  </span>
                </div>
              </div>

              {/* Status Breakdown Grid */}
              <div className="flex-1 w-full grid grid-cols-2 gap-2.5">
                {statusBreakdown.map((item) => {
                  const style = STATUS_STYLES[item.key];
                  return (
                    <div
                      key={item.key}
                      className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${style.bg}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${style.dot}`} />
                        <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 truncate">
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1 shrink-0">
                        <span className={`text-base font-extrabold ${style.text}`}>
                          {item.count}
                        </span>
                        <span className="text-[10px] font-medium text-zinc-400">
                          {item.percent}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Priority Distribution */}
            <div className="space-y-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                  Priority Breakdown
                </span>
                <span className="text-[11px] font-medium text-zinc-400">
                  {taskOverview.totalTasks} total tasks
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex gap-0.5">
                {priorityBreakdown.map((item) =>
                  item.percent > 0 ? (
                    <div
                      key={item.key}
                      style={{ width: `${item.percent}%` }}
                      title={`${item.label}: ${item.count} (${item.percent}%)`}
                      className={`h-full transition-all duration-500 ${PRIORITY_STYLES[item.key].bar}`}
                    />
                  ) : null
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {priorityBreakdown.map((item) => (
                  <div
                    key={item.key}
                    className="inline-flex items-center gap-1.5 text-xs"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${PRIORITY_STYLES[item.key].dot}`}
                    />
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                      {item.label}:
                    </span>
                    <span className={`font-bold ${PRIORITY_STYLES[item.key].badge}`}>
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Right: Weekly Completions Bar Chart */}
      <WeeklyCompletionsCard
        weeklyCompletions={weeklyCompletions}
        weeklyCompletedTotal={weeklyCompletedTotal}
      />
    </div>
  );
}
