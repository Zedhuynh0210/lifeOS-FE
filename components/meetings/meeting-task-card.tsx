"use client";

import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  Circle,
  Pencil,
  Trash2,
} from "lucide-react";
import AiAnalyzeButton from "@/components/tasks/ai-analyze-button";
import TaskAiAnalysisCard from "@/components/tasks/task-ai-analysis-card";
import TaskAiBadge from "@/components/tasks/task-ai-badge";
import TaskRawRequirementBox from "@/components/tasks/task-raw-requirement-box";
import { KANBAN_COLUMNS, PRIORITY_CONFIG } from "@/components/tasks/kanban-data";
import { formatVnDeadlineBadge } from "@/lib/date";
import type { MeetingParticipant } from "@/types/meeting";
import type { MeetingTaskItem } from "@/types/meeting-task";

interface MeetingTaskCardProps {
  task: MeetingTaskItem;
  participants: MeetingParticipant[];
  isHost: boolean;
  canAnalyzeThisTask: boolean;
  canUseAiTaskAnalysis: boolean;
  isAnalyzing: boolean;
  isAiBusy: boolean;
  onEdit: (task: MeetingTaskItem) => void;
  onDelete: (task: MeetingTaskItem) => void;
  onAiAnalyze: (task: MeetingTaskItem) => void;
}

export default function MeetingTaskCard({
  task,
  participants,
  isHost,
  canAnalyzeThisTask,
  canUseAiTaskAnalysis,
  isAnalyzing,
  isAiBusy,
  onEdit,
  onDelete,
  onAiAnalyze,
}: MeetingTaskCardProps) {
  const statusMeta =
    KANBAN_COLUMNS.find((c) => c.id === task.status) ?? KANBAN_COLUMNS[0];
  const priorityMeta = PRIORITY_CONFIG[task.priority];
  const participantMatch = participants.find(
    (p) => p.userId === task.assigneeId
  );
  const assigneeName =
    task.assignee?.name || participantMatch?.user.name || "Unassigned";
  const assigneeAvatar = task.assignee?.avatar || participantMatch?.user.avatar;
  const due = formatVnDeadlineBadge(task.deadline ?? undefined);
  const doneSubtasks = task.subtasks.filter((s) => s.done).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskPct = totalSubtasks
    ? Math.round((doneSubtasks / totalSubtasks) * 100)
    : 0;

  return (
    <article className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-4 shadow-xs hover:border-indigo-500/40 transition-colors flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${statusMeta.badgeColor}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotColor}`} />
              {statusMeta.title}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${priorityMeta.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
              {priorityMeta.label}
            </span>
            {due && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                <Calendar className="h-3 w-3" />
                {due.label}
              </span>
            )}
            <TaskAiBadge analysis={task.aiAnalysis} />
          </div>

          <h3
            className={`text-sm font-extrabold leading-snug ${
              task.status === "DONE"
                ? "line-through text-zinc-400 dark:text-zinc-500"
                : "text-zinc-950 dark:text-white"
            }`}
          >
            {task.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {canAnalyzeThisTask && (
            <AiAnalyzeButton
              canUseAi={canUseAiTaskAnalysis}
              hasAnalysis={Boolean(task.aiAnalysis)}
              isLoading={isAnalyzing}
              disabled={isAiBusy && !isAnalyzing}
              label={
                isAnalyzing
                  ? "AI is analyzing..."
                  : task.aiAnalysis
                    ? "Re-analyze"
                    : "AI Analyze"
              }
              onClick={() => onAiAnalyze(task)}
            />
          )}

          {isHost && (
            <>
              <button
                type="button"
                onClick={() => onEdit(task)}
                title="Edit or reassign task"
                className="h-8 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                title="Delete task"
                className="h-8 w-8 rounded-xl border border-rose-500/25 bg-rose-500/8 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
          {task.description}
        </p>
      )}

      <TaskRawRequirementBox rawRequirement={task.rawRequirement} />

      <TaskAiAnalysisCard
        analysis={task.aiAnalysis}
        currentDescription={task.description}
      />

      {totalSubtasks > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="h-3.5 w-3.5" />
              Subtasks progress
            </span>
            <span className="text-zinc-700 dark:text-zinc-200">
              {doneSubtasks}/{totalSubtasks} ({subtaskPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                subtaskPct === 100 ? "bg-emerald-500" : "bg-indigo-500"
              }`}
              style={{ width: `${subtaskPct}%` }}
            />
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
            {task.subtasks.slice(0, 4).map((sub) => (
              <li
                key={sub.id}
                className="flex items-center gap-1.5 text-[11px] min-w-0"
              >
                {sub.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                )}
                <span
                  className={`truncate ${
                    sub.done
                      ? "line-through text-zinc-400"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {sub.title}
                </span>
              </li>
            ))}
          </ul>
          {task.subtasks.length > 4 && (
            <p className="text-[10px] font-semibold text-zinc-400">
              +{task.subtasks.length - 4} more subtasks
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/70">
        <div className="flex items-center gap-2 min-w-0">
          {assigneeAvatar ? (
            <img
              src={assigneeAvatar}
              alt={assigneeName}
              className="h-6 w-6 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
            />
          ) : (
            <div className="h-6 w-6 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold flex items-center justify-center shrink-0">
              {assigneeName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 truncate">
            {assigneeName}
          </span>
        </div>

        {task.assignedBy?.name && (
          <span className="text-[11px] text-zinc-400 truncate">
            Assigned by {task.assignedBy.name}
          </span>
        )}
      </div>
    </article>
  );
}
