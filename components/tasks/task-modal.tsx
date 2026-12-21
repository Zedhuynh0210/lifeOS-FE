"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Columns3, Flag, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import VnDateInput from "@/components/ui/vn-date-input";
import AiAnalyzeButton from "@/components/tasks/ai-analyze-button";
import TaskAiAnalysisCard from "@/components/tasks/task-ai-analysis-card";
import TaskModalTags from "@/components/tasks/task-modal-tags";
import TaskRawRequirementBox from "@/components/tasks/task-raw-requirement-box";
import TaskSubtasksSection from "@/components/tasks/task-subtasks-section";
import {
  KANBAN_COLUMNS,
  PRIORITY_CONFIG,
} from "@/components/tasks/kanban-data";
import {
  useTaskModal,
  type UseTaskModalParams,
} from "@/hooks/tasks/use-task-modal";
import type { TaskPriority, TaskStatus } from "@/types/task";

interface TaskModalProps extends UseTaskModalParams {
  open: boolean;
  isUpdatingSubtask?: boolean;
  isDeletingSubtask?: boolean;
}

function TaskModalInner(props: Omit<TaskModalProps, "open">) {
  const {
    task,
    minDeadline,
    isSubmitting = false,
    isAddingSubtask = false,
    isUpdatingSubtask = false,
    isDeletingSubtask = false,
    onClose,
  } = props;

  const modal = useTaskModal(props);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={task ? "Edit task" : "Create new task"}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={!isSubmitting ? onClose : undefined}
        className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

        <div className="flex items-center justify-between gap-2 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            {task ? "Task Details" : "Create New Task"}
          </h2>
          <div className="flex items-center gap-2">
            {task && (
              <AiAnalyzeButton
                canUseAi={modal.canUseAiTaskAnalysis}
                hasAnalysis={Boolean(modal.aiAnalysis)}
                isLoading={modal.isAnalyzing}
                disabled={isSubmitting}
                onClick={() => void modal.handleAnalyzeTask()}
              />
            )}
            <button
              type="button"
              disabled={isSubmitting || modal.isAnalyzing}
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <form onSubmit={modal.handleSubmit} className="p-6 flex flex-col gap-4">
          {modal.error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold">
              {modal.error}
            </div>
          )}

          <TaskAiAnalysisCard
            analysis={modal.aiAnalysis}
            currentDescription={modal.description}
          />

          <TaskRawRequirementBox rawRequirement={task?.rawRequirement} />

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Title
            </label>
            <input
              type="text"
              value={modal.title}
              disabled={isSubmitting}
              onChange={(e) => {
                modal.setTitle(e.target.value);
                if (modal.error) modal.setError("");
              }}
              placeholder="e.g. Finalize sprint UI components"
              autoFocus
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Description
            </label>
            <textarea
              rows={3}
              value={modal.description}
              disabled={isSubmitting}
              onChange={(e) => modal.setDescription(e.target.value)}
              placeholder="Add context, acceptance criteria, or notes..."
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all resize-none"
            />
          </div>

          <div
            className={`grid grid-cols-1 ${task ? "sm:grid-cols-3" : "sm:grid-cols-2"} gap-3`}
          >
            {task && (
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <Columns3 className="h-3.5 w-3.5" />
                  Status
                </label>
                <select
                  value={modal.status}
                  disabled={isSubmitting}
                  onChange={(e) => modal.setStatus(e.target.value as TaskStatus)}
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
                value={modal.priority}
                disabled={isSubmitting}
                onChange={(e) =>
                  modal.setPriority(e.target.value as TaskPriority)
                }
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
                value={modal.deadline}
                min={!task ? minDeadline : undefined}
                disabled={isSubmitting}
                onChange={(val) => {
                  modal.setDeadline(val);
                  if (modal.error) modal.setError("");
                }}
              />
            </div>
          </div>

          <TaskModalTags
            tags={modal.tags}
            newTag={modal.newTag}
            isSubmitting={isSubmitting}
            onNewTagChange={modal.setNewTag}
            onAddTag={modal.handleAddTag}
            onRemoveTag={modal.removeTag}
          />

          {task && (
            <TaskSubtasksSection
              subtasks={modal.subtasks}
              newSubtask={modal.newSubtask}
              isSubmitting={isSubmitting}
              isAddingSubtask={isAddingSubtask}
              isUpdatingSubtask={isUpdatingSubtask}
              isDeletingSubtask={isDeletingSubtask}
              onNewSubtaskChange={modal.setNewSubtask}
              onAddSubtask={modal.handleAddSubtask}
              onToggleSubtask={modal.toggleSubtask}
              onRenameSubtask={modal.renameSubtask}
              onRemoveSubtask={modal.removeSubtask}
            />
          )}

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

export default function TaskModal({ open, ...rest }: TaskModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <TaskModalInner
          key={
            rest.task
              ? `edit-${rest.task.id}`
              : `new-${rest.initialStatus ?? "TODO"}-${rest.initialDeadline || "none"}`
          }
          {...rest}
        />
      )}
    </AnimatePresence>
  );
}
