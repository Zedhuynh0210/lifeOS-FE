"use client";

import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useAddSubtaskMutation,
  useDeleteSubtaskMutation,
  useUpdateSubtaskMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import type { TaskSubtask } from "@/types/task";

export function useKanbanSubtasks() {
  const addSubtaskMutation = useAddSubtaskMutation();
  const updateSubtaskMutation = useUpdateSubtaskMutation();
  const deleteSubtaskMutation = useDeleteSubtaskMutation();

  const handleAddSubtask = async (
    taskId: string,
    title: string
  ): Promise<TaskSubtask[] | TaskSubtask | null> => {
    try {
      const result = await addSubtaskMutation.mutateAsync({
        taskId,
        payload: { title, isCompleted: false },
      });
      toast.success("Subtask added");
      if (result?.updatedTask) return result.updatedTask.subtasks;
      if (result?.createdSubtask) return result.createdSubtask;
      return null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to add subtask"));
      throw err;
    }
  };

  const handleUpdateSubtask = async (
    taskId: string,
    subtaskId: string,
    payload: { title: string; done: boolean }
  ): Promise<TaskSubtask[] | TaskSubtask | null> => {
    try {
      const result = await updateSubtaskMutation.mutateAsync({
        taskId,
        subtaskId,
        payload: { title: payload.title, isCompleted: payload.done },
      });
      if (result?.updatedTask) return result.updatedTask.subtasks;
      if (result?.updatedSubtask) return result.updatedSubtask;
      return null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update subtask"));
      throw err;
    }
  };

  const handleDeleteSubtask = async (
    taskId: string,
    subtaskId: string
  ): Promise<TaskSubtask[] | null> => {
    try {
      const updatedTask = await deleteSubtaskMutation.mutateAsync({
        taskId,
        subtaskId,
      });
      toast.success("Subtask deleted");
      return updatedTask ? updatedTask.subtasks : null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete subtask"));
      throw err;
    }
  };

  const handleToggleCardSubtask = (taskId: string, subtask: TaskSubtask) => {
    updateSubtaskMutation.mutate(
      {
        taskId,
        subtaskId: subtask.id,
        payload: { title: subtask.title, isCompleted: !subtask.done },
      },
      {
        onError: (err: unknown) => {
          toast.error(getApiErrorMessage(err, "Failed to update subtask"));
        },
      }
    );
  };

  return {
    isAddingSubtask: addSubtaskMutation.isPending,
    isUpdatingSubtask: updateSubtaskMutation.isPending,
    isDeletingSubtask: deleteSubtaskMutation.isPending,
    handleAddSubtask,
    handleUpdateSubtask,
    handleDeleteSubtask,
    handleToggleCardSubtask,
  };
}
