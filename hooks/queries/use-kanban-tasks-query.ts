"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { taskService, toApiTaskStatus } from "@/services/task";
import { getCookie } from "@/lib/cookies";
import {
  CreateTaskPayload,
  KanbanTask,
  TaskStatus,
  UpdateTaskPayload,
} from "@/types/task";

export const KANBAN_TASKS_QUERY_KEY = ["kanban-tasks"] as const;

export function useKanbanTasksQuery() {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<KanbanTask[]>({
    queryKey: KANBAN_TASKS_QUERY_KEY,
    queryFn: () => taskService.getTasks(),
    enabled: !!token,
    staleTime: 1000 * 60 * 2, // 2 minutes fresh cache
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskService.createTask(payload),
    onSuccess: (createdTask) => {
      if (createdTask) {
        queryClient.setQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY, (prev = []) => {
          const exists = prev.some((t) => t.id === createdTask.id);
          return exists ? prev : [createdTask, ...prev];
        });
      }
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
    },
  });
}

export interface UpdateTaskVariables {
  id: string;
  payload: UpdateTaskPayload;
}

export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateTaskVariables) =>
      taskService.updateTask(id, payload),
    onSuccess: (updatedTask) => {
      if (updatedTask) {
        queryClient.setQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY, (prev = []) =>
          prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      }
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
    },
  });
}

export interface UpdateTaskStatusVariables {
  id: string;
  status: TaskStatus;
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: UpdateTaskStatusVariables) =>
      taskService.updateTaskStatus(id, { status: toApiTaskStatus(status) }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      const previousTasks =
        queryClient.getQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY) ?? [];

      queryClient.setQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY, (prev = []) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );

      return { previousTasks };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData<KanbanTask[]>(
          KANBAN_TASKS_QUERY_KEY,
          context.previousTasks
        );
      }
    },
    onSuccess: (updatedTask) => {
      if (updatedTask) {
        queryClient.setQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY, (prev = []) =>
          prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
    },
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      const previousTasks =
        queryClient.getQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY) ?? [];

      queryClient.setQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY, (prev = []) =>
        prev.filter((t) => t.id !== id)
      );

      return { previousTasks };
    },
    onError: (_err, _id, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData<KanbanTask[]>(
          KANBAN_TASKS_QUERY_KEY,
          context.previousTasks
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
    },
  });
}
