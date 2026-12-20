"use client";

import {
  CheckCircle2,
  Circle,
  ListChecks,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useMeetingTaskForm } from "@/hooks/meetings/use-meeting-task-form";
import type { MeetingParticipant } from "@/types/meeting";
import type {
  CreateMeetingTaskPayload,
  MeetingTaskItem,
  UpdateMeetingTaskPayload,
} from "@/types/meeting-task";
import type { TaskPriority } from "@/types/task";

const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

interface MeetingTaskFormModalProps {
  open: boolean;
  editingTask: MeetingTaskItem | null;
  participants: MeetingParticipant[];
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateMeetingTaskPayload) => Promise<void>;
  onUpdate: (
    taskId: string,
    payload: UpdateMeetingTaskPayload
  ) => Promise<void>;
}

export default function MeetingTaskFormModal({
  open,
  editingTask,
  participants,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: MeetingTaskFormModalProps) {
  const form = useMeetingTaskForm({
    open,
    editingTask,
    participants,
    isSubmitting,
    onCreate,
    onUpdate,
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <ListChecks className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-zinc-950 dark:text-white">
                {form.isEditing ? "Edit / Reassign Task" : "Assign Meeting Task"}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Automatically synced to the assignee&apos;s Kanban &amp; Calendar.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={form.handleSubmit} className="p-5 space-y-4">
          {form.error && (
            <p className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {form.error}
            </p>
          )}

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => form.setTitle(e.target.value)}
              placeholder="e.g., Implement OAuth callback handling"
              className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Assignee <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.assigneeId}
                onChange={(e) => form.setAssigneeId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                required
              >
                <option value="">Select member...</option>
                {participants.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.user.name} {p.role === "HOST" ? "(Host)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => form.setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => form.setDeadline(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:[color-scheme:dark]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Raw Requirement (for AI analysis &amp; context)
            </label>
            <textarea
              rows={2}
              value={form.rawRequirement}
              onChange={(e) => form.setRawRequirement(e.target.value)}
              placeholder="Paste raw notes, requirements, or discussion points from the meeting..."
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => form.setDescription(e.target.value)}
              placeholder="Clear execution details or acceptance criteria..."
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Subtasks ({form.subtasks.length})
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.newSubtaskTitle}
                onChange={(e) => form.setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    form.handleAddSubtask();
                  }
                }}
                placeholder="Add a checklist item and press Enter..."
                className="flex-1 h-9 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="button"
                onClick={form.handleAddSubtask}
                className="h-9 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {form.subtasks.length > 0 && (
              <ul className="mt-2 space-y-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 p-2.5">
                {form.subtasks.map((sub) => (
                  <li
                    key={sub.localId}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => form.handleToggleSubtask(sub.localId)}
                      className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                    >
                      {sub.isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      )}
                      <span
                        className={`truncate ${
                          sub.isCompleted
                            ? "line-through text-zinc-400"
                            : "text-zinc-700 dark:text-zinc-200"
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => form.handleRemoveSubtask(sub.localId)}
                      aria-label="Remove subtask"
                      className="p-1 rounded-md text-zinc-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="h-9 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{form.isEditing ? "Save Changes" : "Assign Task"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
