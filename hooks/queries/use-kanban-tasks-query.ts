"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { taskService } from "@/services/task";
import { getCookie } from "@/lib/cookies";
import { CreateTaskPayload, KanbanTask } from "@/types/task";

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
