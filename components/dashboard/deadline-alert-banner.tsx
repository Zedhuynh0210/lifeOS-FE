"use client";

import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Clock } from "lucide-react";
import { formatVnDate } from "@/lib/date";
import type { KanbanTask } from "@/types/task";

interface DeadlineAlertBannerProps {
  overdueTasks: KanbanTask[];
  approachingTasks: KanbanTask[];
}

export default function DeadlineAlertBanner({
  overdueTasks,
  approachingTasks,
}: DeadlineAlertBannerProps) {
  if (overdueTasks.length === 0 && approachingTasks.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {overdueTasks.length > 0 && (
        <div className="rounded-2xl border border-red-200/90 dark:border-red-500/25 bg-red-50/80 dark:bg-red-500/10 p-4 sm:p-5 flex flex-col gap-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25 shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-red-700 dark:text-red-300">
                  Overdue Tasks ({overdueTasks.length})
                </h2>
                <p className="text-xs text-red-600/80 dark:text-red-400/80">
                  These tasks have passed their deadline
                </p>
              </div>
            </div>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
            >
              View
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="flex flex-col gap-1.5">
            {overdueTasks.slice(0, 3).map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white/80 dark:bg-zinc-950/50 border border-red-200/70 dark:border-red-500/20 text-xs"
              >
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {task.title}
                </span>
                {task.deadline && (
                  <span className="px-2 py-0.5 rounded-md bg-red-500/15 text-red-600 dark:text-red-400 text-[11px] font-bold shrink-0">
                    {formatVnDate(task.deadline)}
                  </span>
                )}
              </li>
            ))}
            {overdueTasks.length > 3 && (
              <li className="text-[11px] font-semibold text-red-600/80 dark:text-red-400/80 px-1">
                +{overdueTasks.length - 3} more overdue task(s)
              </li>
            )}
          </ul>
        </div>
      )}

      {approachingTasks.length > 0 && (
        <div className="rounded-2xl border border-amber-200/90 dark:border-amber-500/25 bg-amber-50/80 dark:bg-amber-500/10 p-4 sm:p-5 flex flex-col gap-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 shrink-0">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-800 dark:text-amber-300">
                  Approaching Deadlines ({approachingTasks.length})
                </h2>
                <p className="text-xs text-amber-700/80 dark:text-amber-400/80">
                  Tasks coming due soon
                </p>
              </div>
            </div>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline shrink-0"
            >
              View
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="flex flex-col gap-1.5">
            {approachingTasks.slice(0, 3).map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white/80 dark:bg-zinc-950/50 border border-amber-200/70 dark:border-amber-500/20 text-xs"
              >
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {task.title}
                </span>
                {task.deadline && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[11px] font-bold shrink-0">
                    {formatVnDate(task.deadline)}
                  </span>
                )}
              </li>
            ))}
            {approachingTasks.length > 3 && (
              <li className="text-[11px] font-semibold text-amber-700/80 dark:text-amber-400/80 px-1">
                +{approachingTasks.length - 3} more approaching task(s)
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
