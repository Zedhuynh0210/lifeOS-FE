"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import {
  DELETED_TASKS_QUERY_KEY,
  KANBAN_TASKS_QUERY_KEY,
  TASK_ANALYTICS_QUERY_KEY,
  TASK_DASHBOARD_QUERY_KEY,
  doesTaskMatchQueryFilter,
  invalidateAllTaskQueries,
  mapTaskInCaches,
  removeTaskFromPaginatedCache,
  restoreTaskCaches,
  snapshotTaskCaches,
} from "@/hooks/queries/kanban-tasks-cache";
import { taskService, toApiTaskStatus } from "@/services/task";
import { getCookie } from "@/lib/cookies";
import type { CalendarDayData } from "@/types/calendar";
import type {
  CreateTaskPayload,
  GetTasksParams,
  PaginatedTasksResult,
  TaskAnalytics,
  TaskDashboardData,
  TaskStatus,
  UpdateTaskPayload,
} from "@/types/task";

export {
  DELETED_TASKS_QUERY_KEY,
  KANBAN_TASKS_QUERY_KEY,
  TASK_ANALYTICS_QUERY_KEY,
  TASK_DASHBOARD_QUERY_KEY,
};

export {
  useAddSubtaskMutation,
  useDeleteSubtaskMutation,
  useUpdateSubtaskMutation,
  type AddSubtaskVariables,
  type DeleteSubtaskVariables,
  type UpdateSubtaskVariables,
} from "@/hooks/queries/use-task-subtasks-mutations";

export function useTaskAnalyticsQuery() {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<TaskAnalytics>({
    queryKey: TASK_ANALYTICS_QUERY_KEY,
    queryFn: () => taskService.getTaskAnalytics(),
    enabled: !!token,
    staleTime: 1000 * 60,
  });
}

export function useTaskDashboardQuery() {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<TaskDashboardData>({
    queryKey: TASK_DASHBOARD_QUERY_KEY,
    queryFn: () => taskService.getTaskDashboard(),
    enabled: !!token,
    staleTime: 1000 * 60,
  });
}

export function useKanbanTasksQuery(params?: GetTasksParams, enabled = true) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  const page = params?.page ?? 1;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const normalizedParams: GetTasksParams = {
    page,
    limit,
    source: params?.source ?? "all",
    ...(params?.date ? { date: params.date } : {}),
    ...(params?.noDeadline ? { noDeadline: true } : {}),
    ...(params?.startDate && params?.endDate
      ? { startDate: params.startDate, endDate: params.endDate }
      : {}),
  };

  return useQuery<PaginatedTasksResult>({
    queryKey: [...KANBAN_TASKS_QUERY_KEY, normalizedParams],
    queryFn: () => taskService.getTasks(normalizedParams),
    enabled: !!token && enabled,
    staleTime: 1000 * 30,
    refetchOnMount: "always",
    placeholderData: keepPreviousData,
  });
}

export function useDeletedTasksQuery(
  page = 1,
  limit = DEFAULT_PAGE_LIMIT,
  enabled = true
) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<PaginatedTasksResult>({
    queryKey: [...DELETED_TASKS_QUERY_KEY, { page, limit }],
    queryFn: () => taskService.getDeletedTasks({ page, limit }),
    enabled: !!token && enabled,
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
        const queries = queryClient.getQueriesData<PaginatedTasksResult>({
          queryKey: KANBAN_TASKS_QUERY_KEY,
        });
        queries.forEach(([queryKey, prev]) => {
          if (!prev || prev.pagination.page !== 1) return;
          const filter = queryKey[1] as GetTasksParams | undefined;
          if (!doesTaskMatchQueryFilter(createdTask, filter)) return;
          if (prev.items.some((t) => t.id === createdTask.id)) return;
          const total = prev.pagination.total + 1;
          const limit = prev.pagination.limit;
          queryClient.setQueryData<PaginatedTasksResult>(queryKey, {
            items: [createdTask, ...prev.items].slice(0, limit),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / limit)),
            },
          });
        });
      }
      invalidateAllTaskQueries(queryClient);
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
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
        );
      }
      invalidateAllTaskQueries(queryClient);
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
      const snapshot = await snapshotTaskCaches(queryClient);
      mapTaskInCaches(queryClient, (tasks) =>
        tasks.map((t) => (t.id === id ? { ...t, status } : t))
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
    onSettled: () => invalidateAllTaskQueries(queryClient, true),
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onMutate: async (id: string) => {
      const snapshot = await snapshotTaskCaches(queryClient);
      removeTaskFromPaginatedCache(queryClient, KANBAN_TASKS_QUERY_KEY, id);
      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) => {
          if (!prev || !prev.tasks.some((t) => t.id === id)) return prev;
          const nextTasks = prev.tasks.filter((t) => t.id !== id);
          return {
            ...prev,
            tasks: nextTasks,
            summary: { ...prev.summary, tasksCount: nextTasks.length },
          };
        }
      );
      return snapshot;
    },
    onError: (_err, _id, context) => restoreTaskCaches(queryClient, context),
    onSettled: () => invalidateAllTaskQueries(queryClient, true),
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
      removeTaskFromPaginatedCache(queryClient, DELETED_TASKS_QUERY_KEY, id);
      return { previousDeletedQueries };
    },
    onError: (_err, _id, context) => {
      context?.previousDeletedQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => invalidateAllTaskQueries(queryClient, true),
  });
}

export function usePurgeTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.purgeTask(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
      const previousDeletedQueries =
        queryClient.getQueriesData<PaginatedTasksResult>({
          queryKey: DELETED_TASKS_QUERY_KEY,
        });
      removeTaskFromPaginatedCache(queryClient, DELETED_TASKS_QUERY_KEY, id);
      return { previousDeletedQueries };
    },
    onError: (_err, _id, context) => {
      context?.previousDeletedQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
    },
  });
}
