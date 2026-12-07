"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  History,
  Loader2,
} from "lucide-react";
import type {
  RecentTaskItem,
  UpcomingTaskItem,
} from "@/hooks/dashboard/use-dashboard-overview";
import type { TaskPriority, TaskStatus } from "@/types/task";

const STATUS_BADGE: Record<TaskStatus, { label: string; className: string }> = {
  TODO: {
    label: "To Do",
    className:
      "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className:
      "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  IN_REVIEW: {
    label: "In Review",
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  DONE: {
    label: "Done",
    className:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
};

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  urgent: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  high: "bg-red-500/10 text-red-600 dark:text-red-400",
  medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  low: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
};

interface TaskActivityWidgetsProps {
  upcomingTasks: UpcomingTaskItem[];
  recentTasks: RecentTaskItem[];
  togglingTaskId: string | null;
  isLoading: boolean;
  onQuickToggleTask: (task: UpcomingTaskItem) => void;
}

export default function TaskActivityWidgets({
  upcomingTasks,
  recentTasks,
  togglingTaskId,
  isLoading,
  onQuickToggleTask,
}: TaskActivityWidgetsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Upcoming Tasks */}
      <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <CalendarClock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                Upcoming Tasks
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Click check icon to mark complete
              </p>
            </div>
          </div>
          <Link
            href="/tasks"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            View all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2.5 animate-pulse">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/60"
              />
            ))}
          </div>
        ) : upcomingTasks.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
            No upcoming tasks scheduled.
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcomingTasks.map((task) => {
              const isDone = task.status === "DONE";
              const isToggling = togglingTaskId === task.id;
              const statusInfo = STATUS_BADGE[task.status];
              const badge = task.deadlineBadge;

              return (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      disabled={Boolean(togglingTaskId)}
                      onClick={() => onQuickToggleTask(task)}
                      aria-label={
                        isDone ? "Mark task as to do" : "Mark task as completed"
                      }
                      className="mt-0.5 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isToggling ? (
                        <Loader2 className="h-4.5 w-4.5 text-indigo-500 animate-spin" />
                      ) : isDone ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                      ) : (
                        <Circle className="h-4.5 w-4.5 text-zinc-300 dark:text-zinc-600 hover:text-indigo-500 transition-colors" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium truncate ${
                          isDone
                            ? "line-through text-zinc-400 dark:text-zinc-500"
                            : "text-zinc-800 dark:text-zinc-200"
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                        {badge && (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              badge.tone === "overdue"
                                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                                : badge.tone === "today" ||
                                    badge.tone === "approaching"
                                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                            }`}
                          >
                            <Clock className="h-2.5 w-2.5" />
                            {badge.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${PRIORITY_BADGE[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Recent Tasks */}
      <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                Recent Tasks
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Latest updated tasks in your workspace
              </p>
            </div>
          </div>
          <Link
            href="/tasks"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            Open board
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2.5 animate-pulse">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/60"
              />
            ))}
          </div>
        ) : recentTasks.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
            No recent task activity yet.
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {recentTasks.map((task) => {
              const statusInfo = STATUS_BADGE[task.status];
              return (
                <li key={task.id}>
                  <Link
                    href="/tasks"
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate">
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                        {task.updatedLabel && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                            <Clock className="h-3 w-3" />
                            {task.updatedLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${PRIORITY_BADGE[task.priority]}`}
                    >
                      {task.priority}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
