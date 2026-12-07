"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Calendar,
  Tag,
  Flag,
  Columns3,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import VnDateInput from "@/components/ui/vn-date-input";
import TaskSubtasksSection from "@/components/tasks/task-subtasks-section";
import { getApiErrorMessage } from "@/lib/axios";
import { toVnDateInputValue } from "@/lib/date";
import {
  KanbanTask,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
} from "@/types/task";
import {
  KANBAN_COLUMNS,
  PRIORITY_CONFIG,
  SUGGESTED_TASK_TAGS,
} from "@/components/tasks/kanban-data";

interface TaskModalProps {
  open: boolean;
  initialStatus?: TaskStatus;
  initialDeadline?: string;
  minDeadline?: string;
  task: KanbanTask | null;
  isSubmitting?: boolean;
  isAddingSubtask?: boolean;
  isUpdatingSubtask?: boolean;
  isDeletingSubtask?: boolean;
  onClose: () => void;
  onSave: (
    payload: Omit<KanbanTask, "id" | "createdAt">,
    existingId?: string
  ) => Promise<void> | void;
  onAddSubtask?: (
    taskId: string,
    title: string
  ) => Promise<TaskSubtask[] | TaskSubtask | null>;
  onUpdateSubtask?: (
    taskId: string,
    subtaskId: string,
    payload: { title: string; done: boolean }
  ) => Promise<TaskSubtask[] | TaskSubtask | null>;
  onDeleteSubtask?: (
    taskId: string,
    subtaskId: string
  ) => Promise<TaskSubtask[] | null>;
}

function toDateInputValue(isoOrDate?: string): string {
  return toVnDateInputValue(isoOrDate);
}

function TaskModalInner({
  initialStatus = "TODO",
  initialDeadline = "",
  minDeadline,
  task,
  isSubmitting = false,
  isAddingSubtask = false,
  isUpdatingSubtask = false,
  isDeletingSubtask = false,
  onClose,
  onSave,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
}: Omit<TaskModalProps, "open">) {
  const [title, setTitle] = useState(() => task?.title ?? "");
  const [description, setDescription] = useState(() => task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(() => task?.status ?? initialStatus);
  const [priority, setPriority] = useState<TaskPriority>(() => task?.priority ?? "medium");
  const [tags, setTags] = useState<string[]>(() => task?.tags ?? []);
  const [newTag, setNewTag] = useState("");
  const [deadline, setDeadline] = useState(
    () => toDateInputValue(task?.deadline) || initialDeadline
  );
  const [subtasks, setSubtasks] = useState<TaskSubtask[]>(() => task?.subtasks ?? []);
  const [newSubtask, setNewSubtask] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSubmitting, onClose]);

  const handleAddTag = (raw?: string) => {
    const value = (raw ?? newTag).trim();
    if (!value) return;
    if (!tags.includes(value)) {
      setTags((prev) => [...prev, value]);
    }
    if (!raw) setNewTag("");
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddSubtask = async () => {
    const trimmed = newSubtask.trim();
    if (!trimmed || isAddingSubtask) return;

    if (task && onAddSubtask) {
      try {
        const result = await onAddSubtask(task.id, trimmed);
        if (Array.isArray(result)) {
          setSubtasks(result);
        } else if (result) {
          setSubtasks((prev) =>
            prev.some((s) => s.id === result.id) ? prev : [...prev, result]
          );
        } else {
          setSubtasks((prev) => [
            ...prev,
            {
              id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title: trimmed,
              done: false,
            },
          ]);
        }
        setNewSubtask("");
      } catch {
        // Error toast already shown by handler; keep user input intact
      }
      return;
    }

    setSubtasks((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        done: false,
      },
    ]);
    setNewSubtask("");
  };

  const applySubtaskUpdate = async (
    subtask: TaskSubtask,
    next: { title: string; done: boolean }
  ) => {
    const previous = subtasks;
    setSubtasks((prev) =>
      prev.map((s) =>
        s.id === subtask.id ? { ...s, title: next.title, done: next.done } : s
      )
    );

    if (task && onUpdateSubtask) {
      try {
        const result = await onUpdateSubtask(task.id, subtask.id, next);
        if (Array.isArray(result)) {
          setSubtasks(result);
        } else if (result) {
          setSubtasks((prev) =>
            prev.map((s) => (s.id === result.id ? result : s))
          );
        }
      } catch (err) {
        setSubtasks(previous);
        throw err;
      }
    }
  };

  const toggleSubtask = (subtask: TaskSubtask) => {
    applySubtaskUpdate(subtask, {
      title: subtask.title,
      done: !subtask.done,
    }).catch(() => {
      // Error toast already shown by handler
    });
  };

  const renameSubtask = async (subtask: TaskSubtask, nextTitle: string) => {
    await applySubtaskUpdate(subtask, {
      title: nextTitle,
      done: subtask.done,
    });
  };

  const removeSubtask = async (id: string) => {
    const previous = subtasks;
    setSubtasks((prev) => prev.filter((s) => s.id !== id));

    if (task && onDeleteSubtask) {
      try {
        const updatedList = await onDeleteSubtask(task.id, id);
        if (Array.isArray(updatedList)) {
          setSubtasks(updatedList);
        }
      } catch {
        setSubtasks(previous);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }
    if (!task && minDeadline && deadline && deadline < minDeadline) {
      setError("Không thể chọn deadline trong quá khứ.");
      return;
    }

    setError("");
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim() || undefined,
          status,
          priority,
          tags,
          deadline: deadline || undefined,
          subtasks,
        },
        task?.id
      );
      onClose();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save task."));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={task ? "Edit task" : "Create new task"}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={!isSubmitting ? onClose : undefined}
        className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            {task ? "Task Details" : "Create New Task"}
          </h2>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Title
            </label>
            <input
              type="text"
              value={title}
              disabled={isSubmitting}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Finalize sprint UI components"
              autoFocus
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              disabled={isSubmitting}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, acceptance criteria, or notes..."
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all resize-none"
            />
          </div>

          {/* Status (edit mode), Priority & Deadline Grid */}
          <div className={`grid grid-cols-1 ${task ? "sm:grid-cols-3" : "sm:grid-cols-2"} gap-3`}>
            {task && (
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <Columns3 className="h-3.5 w-3.5" />
                  Status
                </label>
                <select
                  value={status}
                  disabled={isSubmitting}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                >
                  {KANBAN_COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Flag className="h-3.5 w-3.5" />
                Priority
              </label>
              <select
                value={priority}
                disabled={isSubmitting}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              >
                {(Object.keys(PRIORITY_CONFIG) as TaskPriority[]).map((key) => (
                  <option key={key} value={key}>
                    {PRIORITY_CONFIG[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Calendar className="h-3.5 w-3.5" />
                Deadline
              </label>
              <VnDateInput
                value={deadline}
                min={!task ? minDeadline : undefined}
                disabled={isSubmitting}
                onChange={(val) => {
                  setDeadline(val);
                  if (error) setError("");
                }}
              />
            </div>
          </div>

          {/* Tags Editor */}
          <div className="space-y-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Tag className="h-3.5 w-3.5" />
              Tags
            </label>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-semibold"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      aria-label={`Remove tag ${t}`}
                      className="hover:text-red-500 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                disabled={isSubmitting}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag and press Enter..."
                className="flex-1 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAddTag()}
                className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1">
              {SUGGESTED_TASK_TAGS.filter((s) => !tags.includes(s)).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleAddTag(s)}
                  className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          {/* Subtasks Checklist (shown in edit mode) */}
          {task && (
            <TaskSubtasksSection
              subtasks={subtasks}
              newSubtask={newSubtask}
              isSubmitting={isSubmitting}
              isAddingSubtask={isAddingSubtask}
              isUpdatingSubtask={isUpdatingSubtask}
              isDeletingSubtask={isDeletingSubtask}
              onNewSubtaskChange={setNewSubtask}
              onAddSubtask={handleAddSubtask}
              onToggleSubtask={toggleSubtask}
              onRenameSubtask={renameSubtask}
              onRemoveSubtask={removeSubtask}
            />
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-4 mt-2 border-t border-zinc-100 dark:border-zinc-800/80">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 cursor-pointer inline-flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{task ? "Saving..." : "Creating..."}</span>
                </>
              ) : task ? (
                "Save Changes"
              ) : (
                "Create Task"
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function TaskModal({
  open,
  initialStatus = "TODO",
  initialDeadline = "",
  minDeadline,
  task,
  isSubmitting = false,
  isAddingSubtask = false,
  isUpdatingSubtask = false,
  isDeletingSubtask = false,
  onClose,
  onSave,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
}: TaskModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <TaskModalInner
          key={
            task
              ? `edit-${task.id}`
              : `new-${initialStatus}-${initialDeadline || "none"}`
          }
          initialStatus={initialStatus}
          initialDeadline={initialDeadline}
          minDeadline={minDeadline}
          task={task}
          isSubmitting={isSubmitting}
          isAddingSubtask={isAddingSubtask}
          isUpdatingSubtask={isUpdatingSubtask}
          isDeletingSubtask={isDeletingSubtask}
          onClose={onClose}
          onSave={onSave}
          onAddSubtask={onAddSubtask}
          onUpdateSubtask={onUpdateSubtask}
          onDeleteSubtask={onDeleteSubtask}
        />
      )}
    </AnimatePresence>
  );
}
