"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Calendar } from "lucide-react";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import { formatDeadlineBadge } from "@/components/tasks/kanban-card";
import { KANBAN_COLUMNS, PRIORITY_CONFIG } from "@/components/tasks/kanban-data";
import {
  TaskDeadlineBadge,
  resolveTaskDeadlineAlert,
} from "@/components/tasks/task-deadline-alert";
import TaskMeetingBadge from "@/components/tasks/task-meeting-badge";
import type { KanbanTask, TaskStatus } from "@/types/task";

interface KanbanListViewProps {
  tasks: KanbanTask[];
  hasActiveFilters: boolean;
  onEdit: (task: KanbanTask) => void;
  onMoveStatus: (taskId: string, status: TaskStatus) => void;
}

export default function KanbanListView({
  tasks,
  hasActiveFilters,
  onEdit,
  onMoveStatus,
}: KanbanListViewProps) {
  const { overdue, approaching } = useDeadlinesStore();
  const overdueIds = useMemo(() => new Set(overdue.map((t) => t.id)), [overdue]);
  const approachingIds = useMemo(
    () => new Set(approaching.map((t) => t.id)),
    [approaching]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 overflow-hidden shadow-xs"
    >
      {tasks.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            No tasks found
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {hasActiveFilters
              ? "Try clearing your filters."
              : "Create your first task to get started."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {tasks.map((task) => {
            const priorityMeta = PRIORITY_CONFIG[task.priority];
            const due = formatDeadlineBadge(task.deadline);
            const deadlineAlert = resolveTaskDeadlineAlert(
              task,
              due,
              overdueIds,
              approachingIds
            );
            return (
              <div
                key={task.id}
                onClick={() => onEdit(task)}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveStatus(
                        task.id,
                        task.status === "DONE" ? "TODO" : "DONE"
                      );
                    }}
                    aria-label="Toggle done"
                    className="mt-0.5 sm:mt-0 cursor-pointer shrink-0"
                  >
                    <CheckCircle2
                      className={`h-4.5 w-4.5 transition-colors ${
                        task.status === "DONE"
                          ? "text-emerald-500"
                          : "text-zinc-300 dark:text-zinc-700 hover:text-indigo-500"
                      }`}
                    />
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold truncate ${
                        task.status === "DONE"
                          ? "line-through text-zinc-400"
                          : "text-zinc-900 dark:text-zinc-100"
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {task.description}
                      </p>
                    )}
                    {task.meeting && (
                      <div className="mt-1">
                        <TaskMeetingBadge task={task} compact />
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 flex-wrap shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${priorityMeta.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                    {priorityMeta.label}
                  </span>
                  {task.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[11px] font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                  <TaskDeadlineBadge alert={deadlineAlert} due={due} />
                  {due && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 ${
                        deadlineAlert === "overdue"
                          ? "text-red-600 dark:text-red-400 font-semibold"
                          : deadlineAlert === "approaching"
                            ? "text-amber-700 dark:text-amber-400 font-semibold"
                            : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      <Calendar className="h-3 w-3" />
                      {due.label}
                    </span>
                  )}
                  <select
                    value={task.status}
                    onChange={(e) =>
                      onMoveStatus(task.id, e.target.value as TaskStatus)
                    }
                    aria-label="Change task status"
                    className="h-7 px-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none cursor-pointer"
                  >
                    {KANBAN_COLUMNS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
