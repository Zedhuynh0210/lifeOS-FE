"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  Circle,
  GripVertical,
  MoreHorizontal,
  ArrowRight,
  Trash2,
  Pencil,
} from "lucide-react";
import { formatVnDeadlineBadge } from "@/lib/date";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import { KanbanTask, TaskStatus, TaskSubtask } from "@/types/task";
import { KANBAN_COLUMNS, PRIORITY_CONFIG } from "@/components/tasks/kanban-data";
import {
  TaskDeadlineBanner,
  resolveTaskDeadlineAlert,
} from "@/components/tasks/task-deadline-alert";
import TaskAiBadge from "@/components/tasks/task-ai-badge";
import TaskMeetingBadge from "@/components/tasks/task-meeting-badge";

interface KanbanCardProps {
  task: KanbanTask;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  onEdit: (task: KanbanTask) => void;
  onMoveStatus: (taskId: string, newStatus: TaskStatus) => void;
  onDelete: (taskId: string) => void;
  onToggleSubtask?: (taskId: string, subtask: TaskSubtask) => void;
}

export function formatDeadlineBadge(dateStr?: string) {
  return formatVnDeadlineBadge(dateStr);
}

export default function KanbanCard({
  task,
  isDragging,
  onDragStart,
  onDragEnd,
  onEdit,
  onMoveStatus,
  onDelete,
  onToggleSubtask,
}: KanbanCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { overdue, approaching } = useDeadlinesStore();

  const overdueIds = useMemo(() => new Set(overdue.map((t) => t.id)), [overdue]);
  const approachingIds = useMemo(
    () => new Set(approaching.map((t) => t.id)),
    [approaching]
  );

  const priorityMeta = PRIORITY_CONFIG[task.priority];
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.done).length;
  const subtaskPercent = subtasks.length
    ? Math.round((completedSubtasks / subtasks.length) * 100)
    : 0;
  const due = formatDeadlineBadge(task.deadline);
  const deadlineAlert = resolveTaskDeadlineAlert(
    task,
    due,
    overdueIds,
    approachingIds
  );
  const visibleTags = task.tags.slice(0, 2);
  const extraTagCount = Math.max(0, task.tags.length - visibleTags.length);

  const cardToneClass = isDragging
    ? "border-indigo-500 ring-2 ring-indigo-500/25 shadow-lg bg-white dark:bg-zinc-900"
    : deadlineAlert === "overdue"
      ? "bg-red-50/40 dark:bg-red-950/15 border-red-300/90 dark:border-red-500/40 hover:border-red-400 dark:hover:border-red-500/60 hover:shadow-md hover:shadow-red-500/10"
      : deadlineAlert === "approaching"
        ? "bg-amber-50/40 dark:bg-amber-950/15 border-amber-300/90 dark:border-amber-500/40 hover:border-amber-400 dark:hover:border-amber-500/60 hover:shadow-md hover:shadow-amber-500/10"
        : "bg-white dark:bg-zinc-900 border-zinc-200/85 dark:border-zinc-800/90 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 hover:shadow-md hover:shadow-zinc-900/[0.04] dark:hover:shadow-black/40";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isDragging ? 0.45 : 1, y: 0, scale: isDragging ? 0.98 : 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.18 }}
    >
      <div
        draggable
        onDragStart={(e) => onDragStart(e, task.id)}
        onDragEnd={onDragEnd}
        onClick={() => onEdit(task)}
        className={`group relative rounded-xl border transition-all duration-200 p-3.5 cursor-grab active:cursor-grabbing select-none ${cardToneClass}`}
      >
      <TaskDeadlineBanner alert={deadlineAlert} due={due} />
      {/* Top Row: Priority + Tags + Actions */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${priorityMeta.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
            {priorityMeta.label}
          </span>
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800/90 text-zinc-600 dark:text-zinc-300 text-[10px] font-semibold max-w-[90px] truncate"
            >
              {tag}
            </span>
          ))}
          {extraTagCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] font-semibold">
              +{extraTagCount}
            </span>
          )}
        </div>

        <div
          className="relative flex items-center gap-0.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-700 opacity-0 group-hover:opacity-100 transition-opacity" />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Task actions"
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(task);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-zinc-400" />
                  Edit details
                </button>

                <div className="my-1 border-t border-zinc-100 dark:border-zinc-800/80" />
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Move to
                </p>
                {KANBAN_COLUMNS.filter((c) => c.id !== task.status).map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onMoveStatus(task.id, col.id);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${col.dotColor}`} />
                      {col.title}
                    </span>
                    <ArrowRight className="h-3 w-3 opacity-60" />
                  </button>
                ))}

                <div className="my-1 border-t border-zinc-100 dark:border-zinc-800/80" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(task.id);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <h3
        className={`text-sm font-semibold leading-snug ${
          task.status === "DONE"
            ? "line-through text-zinc-400 dark:text-zinc-500"
            : "text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"
        }`}
      >
        {task.title}
      </h3>

      {task.description && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      <TaskMeetingBadge task={task} />

      {/* Subtasks Progress & Titles */}
      {subtasks.length > 0 && (
        <div className="mt-3 space-y-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <CheckSquare className="h-3.5 w-3.5 text-zinc-400" />
                Subtasks
              </span>
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {completedSubtasks}/{subtasks.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  subtaskPercent === 100 ? "bg-emerald-500" : "bg-indigo-500"
                }`}
                style={{ width: `${subtaskPercent}%` }}
              />
            </div>
          </div>

          <ul
            className="space-y-1 rounded-lg bg-zinc-50/90 dark:bg-zinc-950/50 border border-zinc-200/60 dark:border-zinc-800/70 p-2"
            onClick={(e) => e.stopPropagation()}
          >
            {subtasks.map((sub) => (
              <li key={sub.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onToggleSubtask?.(task.id, sub)}
                  className="w-full flex items-start gap-1.5 text-left rounded-md px-1 py-0.5 -mx-1 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  {sub.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500 shrink-0 mt-0.5" />
                  )}
                  <span
                    className={`text-[11px] leading-snug break-words ${
                      sub.done
                        ? "line-through text-zinc-400 dark:text-zinc-500"
                        : "text-zinc-700 dark:text-zinc-200 font-medium"
                    }`}
                  >
                    {sub.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer Meta: Deadline & AI Badge */}
      {(due || task.aiAnalysis) && (
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/70 flex items-center justify-between gap-2 flex-wrap">
          {due ? (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                task.status === "DONE"
                  ? "text-zinc-400 dark:text-zinc-500 bg-zinc-100/70 dark:bg-zinc-800/60"
                  : deadlineAlert === "overdue"
                    ? "text-red-600 dark:text-red-400 bg-red-500/12"
                    : deadlineAlert === "approaching"
                      ? "text-amber-700 dark:text-amber-400 bg-amber-500/12"
                      : "text-zinc-500 dark:text-zinc-400 bg-zinc-100/80 dark:bg-zinc-800/70"
              }`}
            >
              <Calendar className="h-3 w-3" />
              {due.label}
            </span>
          ) : (
            <span />
          )}
          <TaskAiBadge analysis={task.aiAnalysis} />
        </div>
      )}
      </div>
    </motion.div>
  );
}
