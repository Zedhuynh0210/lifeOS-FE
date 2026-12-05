"use client";

import { useState } from "react";
import { Check, CheckCircle2, Circle, Loader2, Pencil, Plus, X } from "lucide-react";
import type { TaskSubtask } from "@/types/task";

interface TaskSubtasksSectionProps {
  subtasks: TaskSubtask[];
  newSubtask: string;
  isSubmitting: boolean;
  isAddingSubtask: boolean;
  isUpdatingSubtask: boolean;
  isDeletingSubtask: boolean;
  onNewSubtaskChange: (value: string) => void;
  onAddSubtask: () => void;
  onToggleSubtask: (subtask: TaskSubtask) => void;
  onRenameSubtask: (subtask: TaskSubtask, nextTitle: string) => Promise<void> | void;
  onRemoveSubtask: (id: string) => void;
}

export default function TaskSubtasksSection({
  subtasks,
  newSubtask,
  isSubmitting,
  isAddingSubtask,
  isUpdatingSubtask,
  isDeletingSubtask,
  onNewSubtaskChange,
  onAddSubtask,
  onToggleSubtask,
  onRenameSubtask,
  onRemoveSubtask,
}: TaskSubtasksSectionProps) {
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const isDisabled =
    isSubmitting || isAddingSubtask || isUpdatingSubtask || isDeletingSubtask;

  const startEditing = (sub: TaskSubtask) => {
    setEditingSubtaskId(sub.id);
    setEditingTitle(sub.title);
  };

  const cancelEditing = () => {
    setEditingSubtaskId(null);
    setEditingTitle("");
  };

  const commitEditing = async (sub: TaskSubtask) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      cancelEditing();
      return;
    }
    if (trimmed === sub.title) {
      cancelEditing();
      return;
    }
    try {
      await onRenameSubtask(sub, trimmed);
      cancelEditing();
    } catch {
      // Keep input open if update failed
    }
  };

  return (
    <div className="space-y-2 pt-1">
      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Subtasks ({subtasks.filter((s) => s.done).length}/{subtasks.length})
      </label>

      {subtasks.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {subtasks.map((sub) => {
            const isEditing = editingSubtaskId === sub.id;

            return (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200/70 dark:border-zinc-800/70"
              >
                {isEditing ? (
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <input
                      type="text"
                      autoFocus
                      value={editingTitle}
                      disabled={isUpdatingSubtask}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          commitEditing(sub);
                        } else if (e.key === "Escape") {
                          e.preventDefault();
                          cancelEditing();
                        }
                      }}
                      className="flex-1 min-w-0 rounded-lg bg-white dark:bg-zinc-900 border border-indigo-500/50 px-2.5 py-1 text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={isUpdatingSubtask || !editingTitle.trim()}
                      onClick={() => commitEditing(sub)}
                      aria-label="Save subtask title"
                      className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer disabled:opacity-50"
                    >
                      {isUpdatingSubtask ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Check className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isUpdatingSubtask}
                      onClick={cancelEditing}
                      aria-label="Cancel editing subtask"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => onToggleSubtask(sub)}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer disabled:opacity-60"
                    >
                      {sub.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-400 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-medium truncate ${
                          sub.done
                            ? "line-through text-zinc-400"
                            : "text-zinc-700 dark:text-zinc-200"
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => startEditing(sub)}
                        aria-label="Edit subtask title"
                        className="p-1 text-zinc-400 hover:text-indigo-500 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onRemoveSubtask(sub.id)}
                        aria-label="Remove subtask"
                        className="p-1 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={newSubtask}
          disabled={isDisabled}
          onChange={(e) => onNewSubtaskChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddSubtask();
            }
          }}
          placeholder="Add a subtask and press Enter..."
          className="flex-1 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 disabled:opacity-60"
        />
        <button
          type="button"
          disabled={isDisabled || !newSubtask.trim()}
          onClick={onAddSubtask}
          className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAddingSubtask ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          <span>{isAddingSubtask ? "Adding..." : "Add"}</span>
        </button>
      </div>
    </div>
  );
}
