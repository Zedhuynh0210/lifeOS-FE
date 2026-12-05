"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import { taskService, toApiTaskStatus } from "@/services/task";
import { getCookie } from "@/lib/cookies";
import {
  CreateTaskPayload,
  PaginatedTasksResult,
  TaskStatus,
  UpdateTaskPayload,
} from "@/types/task";

export const KANBAN_TASKS_QUERY_KEY = ["kanban-tasks"] as const;
export const DELETED_TASKS_QUERY_KEY = ["deleted-tasks"] as const;

export function useKanbanTasksQuery(page = 1, limit = DEFAULT_PAGE_LIMIT) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<PaginatedTasksResult>({
    queryKey: [...KANBAN_TASKS_QUERY_KEY, { page, limit }],
    queryFn: () => taskService.getTasks({ page, limit }),
    enabled: !!token,
    staleTime: 1000 * 60 * 2,
    placeholderData: keepPreviousData,
  });
}

export function useDeletedTasksQuery(page = 1, limit = DEFAULT_PAGE_LIMIT) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<PaginatedTasksResult>({
    queryKey: [...DELETED_TASKS_QUERY_KEY, { page, limit }],
    queryFn: () => taskService.getDeletedTasks({ page, limit }),
    enabled: !!token,
    staleTime: 1000 * 60 * 2,
    placeholderData: keepPreviousData,
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskService.createTask(payload),
    onSuccess: (createdTask) => {
      if (createdTask) {
        queryClient.setQueriesData<PaginatedTasksResult>(
          { queryKey: KANBAN_TASKS_QUERY_KEY },
          (prev) => {
            if (!prev || prev.pagination.page !== 1) return prev;
            const exists = prev.items.some((t) => t.id === createdTask.id);
            if (exists) return prev;
            const total = prev.pagination.total + 1;
            const limit = prev.pagination.limit;
            return {
              items: [createdTask, ...prev.items].slice(0, limit),
              pagination: {
                ...prev.pagination,
                total,
                pages: Math.max(1, Math.ceil(total / limit)),
              },
            };
          }
        );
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
        queryClient.setQueriesData<PaginatedTasksResult>(
          { queryKey: KANBAN_TASKS_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              items: prev.items.map((t) =>
                t.id === updatedTask.id ? updatedTask : t
              ),
            };
          }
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
      const previousQueries = queryClient.getQueriesData<PaginatedTasksResult>({
        queryKey: KANBAN_TASKS_QUERY_KEY,
      });

      queryClient.setQueriesData<PaginatedTasksResult>(
        { queryKey: KANBAN_TASKS_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((t) => (t.id === id ? { ...t, status } : t)),
          };
        }
      );

      return { previousQueries };
    },
    onError: (_err, _vars, context) => {
      context?.previousQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: (updatedTask) => {
      if (updatedTask) {
        queryClient.setQueriesData<PaginatedTasksResult>(
          { queryKey: KANBAN_TASKS_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              items: prev.items.map((t) =>
                t.id === updatedTask.id ? updatedTask : t
              ),
            };
          }
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
    },
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      const previousQueries = queryClient.getQueriesData<PaginatedTasksResult>({
        queryKey: KANBAN_TASKS_QUERY_KEY,
      });

      queryClient.setQueriesData<PaginatedTasksResult>(
        { queryKey: KANBAN_TASKS_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const hadItem = prev.items.some((t) => t.id === id);
          if (!hadItem) return prev;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: prev.items.filter((t) => t.id !== id),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
      );

      return { previousQueries };
    },
    onError: (_err, _id, context) => {
      context?.previousQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
    },
  });
}

export function useRestoreTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.restoreTask(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
      const previousDeletedQueries =
        queryClient.getQueriesData<PaginatedTasksResult>({
          queryKey: DELETED_TASKS_QUERY_KEY,
        });

      queryClient.setQueriesData<PaginatedTasksResult>(
        { queryKey: DELETED_TASKS_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const hadItem = prev.items.some((t) => t.id === id);
          if (!hadItem) return prev;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: prev.items.filter((t) => t.id !== id),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
      );

      return { previousDeletedQueries };
    },
    onError: (_err, _id, context) => {
      context?.previousDeletedQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
    },
  });
}
