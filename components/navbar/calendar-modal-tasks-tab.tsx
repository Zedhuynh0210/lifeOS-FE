"use client";

import { Calendar, CheckCircle2, Circle } from "lucide-react";
import TaskMeetingBadge from "@/components/tasks/task-meeting-badge";
import { formatVnDeadlineBadge } from "@/lib/date";
import type { KanbanTask, TaskPriority, TaskStatus } from "@/types/task";

const TASK_STATUS_LABEL: Record<TaskStatus, { label: string; style: string }> = {
  TODO: {
    label: "To Do",
    style: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300",
  },
  IN_PROGRESS: {
    label: "Doing",
    style: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  },
  IN_REVIEW: {
    label: "Review",
    style: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  },
  DONE: {
    label: "Done",
    style: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  },
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  urgent: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
  high: "text-red-600 dark:text-red-400 bg-red-500/10",
  medium: "text-amber-700 dark:text-amber-400 bg-amber-500/10",
  low: "text-sky-600 dark:text-sky-400 bg-sky-500/10",
};

interface CalendarModalTasksTabProps {
  tasks: KanbanTask[];
}

export default function CalendarModalTasksTab({
  tasks,
}: CalendarModalTasksTabProps) {
  if (tasks.length === 0) {
    return (
      <p className="py-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
        No tasks for this day.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {tasks.map((task) => {
        const statusInfo = TASK_STATUS_LABEL[task.status];
        const isDone = task.status === "DONE";
        const due = formatVnDeadlineBadge(task.deadline);
        const isOverdue = !isDone && due?.tone === "overdue";
        const isApproaching = !isDone && due?.tone === "approaching";

        return (
          <li
            key={task.id}
            className="w-full flex flex-col gap-1.5 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                )}
                <span
                  className={`text-xs font-semibold truncate ${
                    isDone
                      ? "line-through text-zinc-400 dark:text-zinc-500"
                      : "text-zinc-800 dark:text-zinc-100"
                  }`}
                >
                  {task.title}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${PRIORITY_STYLE[task.priority]}`}
                >
                  {task.priority}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${statusInfo.style}`}
                >
                  {statusInfo.label}
                </span>
              </div>
            </div>

            {(due || task.meeting) && (
              <div className="flex items-center gap-1.5 flex-wrap pl-5">
                {due && (
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                      isDone
                        ? "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500"
                        : isOverdue
                          ? "bg-red-500/15 text-red-600 dark:text-red-400"
                          : isApproaching
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                            : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    <Calendar className="h-2.5 w-2.5" />
                    {isOverdue ? `Overdue · ${due.label}` : due.label}
                  </span>
                )}
                <TaskMeetingBadge task={task} compact />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
