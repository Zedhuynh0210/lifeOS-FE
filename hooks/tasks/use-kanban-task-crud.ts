"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { toVnDateInputValue } from "@/lib/date";
import { toApiTaskPriority, toIsoDeadline } from "@/services/task";
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useRestoreTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import type { TaskScopeMode } from "@/hooks/tasks/kanban-board-helpers";
import type { KanbanTask } from "@/types/task";

interface UseKanbanTaskCrudOptions {
  tasks: KanbanTask[];
  scopeMode: TaskScopeMode;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
}

export function useKanbanTaskCrud({
  tasks,
  scopeMode,
  page,
  setPage,
}: UseKanbanTaskCrudOptions) {
  const createTaskMutation = useCreateTaskMutation();
  const updateTaskMutation = useUpdateTaskMutation();
  const updateTaskStatusMutation = useUpdateTaskStatusMutation();
  const deleteTaskMutation = useDeleteTaskMutation();
  const restoreTaskMutation = useRestoreTaskMutation();

  const [deletingTask, setDeletingTask] = useState<KanbanTask | null>(null);

  const handleSaveTask = async (
    payload: Omit<KanbanTask, "id" | "createdAt">,
    existingId?: string
  ) => {
    const apiPayload = {
      title: payload.title,
      description: payload.description,
      priority: toApiTaskPriority(payload.priority),
      deadline: toIsoDeadline(payload.deadline),
      tags: payload.tags,
    };

    if (existingId) {
      const existingTask = tasks.find((t) => t.id === existingId);
      // The backend rejects past deadlines, so an overdue one is only sent when it was changed
      const isDeadlineUnchanged =
        existingTask !== undefined &&
        toVnDateInputValue(existingTask.deadline) === toVnDateInputValue(payload.deadline);
      await updateTaskMutation.mutateAsync({
        id: existingId,
        payload: {
          ...apiPayload,
          deadline: isDeadlineUnchanged ? undefined : apiPayload.deadline ?? null,
        },
      });
      if (existingTask && existingTask.status !== payload.status) {
        await updateTaskStatusMutation.mutateAsync({
          id: existingId,
          status: payload.status,
        });
      }
      toast.success("Task updated successfully");
      return;
    }

    const created = await createTaskMutation.mutateAsync(apiPayload);
    if (created && payload.status && payload.status !== "TODO") {
      await updateTaskStatusMutation.mutateAsync({
        id: created.id,
        status: payload.status,
      });
    }
    toast.success("Task created successfully");
  };

  const confirmDeleteTask = async () => {
    if (!deletingTask) return;
    const targetId = deletingTask.id;
    const targetTitle = deletingTask.title;
    const shouldStepBack =
      scopeMode === "all" && tasks.length <= 1 && page > 1;
    try {
      await deleteTaskMutation.mutateAsync(targetId);
      setDeletingTask(null);
      if (shouldStepBack) setPage((prev) => Math.max(1, prev - 1));
      toast.success(`"${targetTitle}" moved to Trash`, {
        duration: 6000,
        classNames: { actionButton: "toast-restore-btn" },
        action: {
          label: "Restore",
          onClick: () => {
            restoreTaskMutation
              .mutateAsync(targetId)
              .then(() => toast.success(`Restored "${targetTitle}"`))
              .catch((err: unknown) =>
                toast.error(getApiErrorMessage(err, "Failed to restore task"))
              );
          },
        },
      });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete task"));
    }
  };

  return {
    createTaskMutation,
    updateTaskStatusMutation,
    isSubmitting:
      createTaskMutation.isPending ||
      updateTaskMutation.isPending ||
      updateTaskStatusMutation.isPending,
    handleSaveTask,
    deletingTask,
    isDeleting: deleteTaskMutation.isPending,
    requestDeleteTask: (taskId: string) =>
      setDeletingTask(tasks.find((t) => t.id === taskId) ?? null),
    cancelDeleteTask: () => {
      if (!deleteTaskMutation.isPending) setDeletingTask(null);
    },
    confirmDeleteTask,
  };
}
