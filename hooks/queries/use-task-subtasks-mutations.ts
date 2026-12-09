"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import {
  KANBAN_TASKS_QUERY_KEY,
  mapTaskInCaches,
  restoreTaskCaches,
  snapshotTaskCaches,
} from "@/hooks/queries/kanban-tasks-cache";
import { taskService } from "@/services/task";
import type { CreateSubtaskPayload, UpdateSubtaskPayload } from "@/types/task";

export interface AddSubtaskVariables {
  taskId: string;
  payload: CreateSubtaskPayload;
}

export function useAddSubtaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, payload }: AddSubtaskVariables) =>
      taskService.addSubtask(taskId, payload),
    onSuccess: (result, { taskId }) => {
      if (result?.updatedTask) {
        const updatedTask = result.updatedTask;
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      } else if (result?.createdSubtask) {
        const createdSubtask = result.createdSubtask;
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.some((s) => s.id === createdSubtask.id)
                    ? t.subtasks
                    : [...t.subtasks, createdSubtask],
                }
              : t
          )
        );
      }
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
    },
  });
}

export interface UpdateSubtaskVariables {
  taskId: string;
  subtaskId: string;
  payload: UpdateSubtaskPayload;
}

export function useUpdateSubtaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, subtaskId, payload }: UpdateSubtaskVariables) =>
      taskService.updateSubtask(taskId, subtaskId, payload),
    onMutate: async ({ taskId, subtaskId, payload }) => {
      const snapshot = await snapshotTaskCaches(queryClient);

      mapTaskInCaches(queryClient, (tasks) =>
        tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((s) =>
                  s.id === subtaskId
                    ? {
                        ...s,
                        title: payload.title.trim(),
                        done: payload.isCompleted,
                      }
                    : s
                ),
              }
            : t
        )
      );

      return snapshot;
    },
    onError: (_err, _vars, context) => restoreTaskCaches(queryClient, context),
    onSuccess: (result, { taskId }) => {
      if (result?.updatedTask) {
        const updatedTask = result.updatedTask;
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      } else if (result?.updatedSubtask) {
        const updatedSubtask = result.updatedSubtask;
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((s) =>
                    s.id === updatedSubtask.id ? updatedSubtask : s
                  ),
                }
              : t
          )
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
    },
  });
}

export interface DeleteSubtaskVariables {
  taskId: string;
  subtaskId: string;
}

export function useDeleteSubtaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, subtaskId }: DeleteSubtaskVariables) =>
      taskService.deleteSubtask(taskId, subtaskId),
    onMutate: async ({ taskId, subtaskId }) => {
      const snapshot = await snapshotTaskCaches(queryClient);

      mapTaskInCaches(queryClient, (tasks) =>
        tasks.map((t) =>
          t.id === taskId
            ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) }
            : t
        )
      );

      return snapshot;
    },
    onError: (_err, _vars, context) => restoreTaskCaches(queryClient, context),
    onSuccess: (updatedTask) => {
      if (updatedTask) {
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
    },
  });
}
