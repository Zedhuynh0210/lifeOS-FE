"use client";

import { AlertTriangle, Clock } from "lucide-react";
import type { formatVnDeadlineBadge } from "@/lib/date";
import type { KanbanTask } from "@/types/task";

export type TaskDeadlineAlertLevel = "overdue" | "approaching" | null;
export type DeadlineBadgeInfo = ReturnType<typeof formatVnDeadlineBadge>;

export function resolveTaskDeadlineAlert(
  task: KanbanTask,
  due: DeadlineBadgeInfo,
  overdueIds: ReadonlySet<string>,
  approachingIds: ReadonlySet<string>
): TaskDeadlineAlertLevel {
  if (task.status === "DONE") return null;
  if (overdueIds.has(task.id) || due?.tone === "overdue") return "overdue";
  if (
    approachingIds.has(task.id) ||
    due?.tone === "today" ||
    due?.tone === "approaching"
  ) {
    return "approaching";
  }
  return null;
}

function getAlertText(
  alert: Exclude<TaskDeadlineAlertLevel, null>,
  due: DeadlineBadgeInfo
): string {
  if (alert === "overdue") {
    if (due && due.diffDays < 0) {
      const days = Math.abs(due.diffDays);
      return `Overdue (${days}d)`;
    }
    return "Overdue";
  }
  if (due?.diffDays === 0) return "Due today";
  if (due?.diffDays === 1) return "Due tomorrow";
  return "Due soon";
}

export function TaskDeadlineBanner({
  alert,
  due,
}: {
  alert: TaskDeadlineAlertLevel;
  due: DeadlineBadgeInfo;
}) {
  if (!alert) return null;

  const isOverdue = alert === "overdue";
  const text = getAlertText(alert, due);

  return (
    <div
      className={`mb-2.5 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold ${
        isOverdue
          ? "bg-red-500/12 border-red-500/25 text-red-600 dark:text-red-400"
          : "bg-amber-500/12 border-amber-500/25 text-amber-700 dark:text-amber-400"
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        {isOverdue ? (
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <Clock className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>{text}</span>
      </span>
      {due?.label && (
        <span className="text-[10px] font-semibold opacity-90 shrink-0">
          {due.label}
        </span>
      )}
    </div>
  );
}

export function TaskDeadlineBadge({
  alert,
  due,
}: {
  alert: TaskDeadlineAlertLevel;
  due: DeadlineBadgeInfo;
}) {
  if (!alert) return null;

  const isOverdue = alert === "overdue";
  const text = getAlertText(alert, due);

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider shrink-0 ${
        isOverdue
          ? "bg-red-500/12 border-red-500/25 text-red-600 dark:text-red-400"
          : "bg-amber-500/12 border-amber-500/25 text-amber-700 dark:text-amber-400"
      }`}
    >
      {isOverdue ? (
        <AlertTriangle className="h-3 w-3 shrink-0" />
      ) : (
        <Clock className="h-3 w-3 shrink-0" />
      )}
      <span>{text}</span>
    </span>
  );
}
