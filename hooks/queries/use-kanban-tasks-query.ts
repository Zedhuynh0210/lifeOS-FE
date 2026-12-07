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
import { toVnDateInputValue } from "@/lib/date";
import {
  CreateSubtaskPayload,
  CreateTaskPayload,
  GetTasksParams,
  KanbanTask,
  PaginatedTasksResult,
  TaskAnalytics,
  TaskCalendarData,
  TaskDashboardData,
  TaskStatus,
  UpdateSubtaskPayload,
  UpdateTaskPayload,
} from "@/types/task";

export const KANBAN_TASKS_QUERY_KEY = ["kanban-tasks"] as const;
export const DELETED_TASKS_QUERY_KEY = ["deleted-tasks"] as const;
export const TASKS_CALENDAR_QUERY_KEY = ["tasks-calendar"] as const;
export const TASK_ANALYTICS_QUERY_KEY = ["task-analytics"] as const;
export const TASK_DASHBOARD_QUERY_KEY = ["task-dashboard"] as const;

function doesTaskMatchQueryFilter(
  task: KanbanTask,
  filter?: GetTasksParams
): boolean {
  if (!filter) return true;
  const taskDateKey = toVnDateInputValue(task.deadline);

  if (filter.date) {
    return taskDateKey === filter.date;
  }
  if (filter.noDeadline) {
    return !taskDateKey;
  }
  if (filter.startDate && filter.endDate) {
    return (
      Boolean(taskDateKey) &&
      taskDateKey >= filter.startDate &&
      taskDateKey <= filter.endDate
    );
  }
  return true;
}

export function useTasksCalendarQuery(month: number, year: number) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<TaskCalendarData>({
    queryKey: [...TASKS_CALENDAR_QUERY_KEY, { month, year }],
    queryFn: () => taskService.getTasksCalendar(month, year),
    enabled: !!token,
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });
}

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

export function useKanbanTasksQuery(params?: GetTasksParams) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  const page = params?.page ?? 1;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const normalizedParams: GetTasksParams = {
    page,
    limit,
    ...(params?.date ? { date: params.date } : {}),
    ...(params?.noDeadline ? { noDeadline: true } : {}),
    ...(params?.startDate && params?.endDate
      ? { startDate: params.startDate, endDate: params.endDate }
      : {}),
  };

  return useQuery<PaginatedTasksResult>({
    queryKey: [...KANBAN_TASKS_QUERY_KEY, normalizedParams],
    queryFn: () => taskService.getTasks(normalizedParams),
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
        const queries = queryClient.getQueriesData<PaginatedTasksResult>({
          queryKey: KANBAN_TASKS_QUERY_KEY,
        });
        queries.forEach(([queryKey, prev]) => {
          if (!prev || prev.pagination.page !== 1) return;
          const filter = queryKey[1] as GetTasksParams | undefined;
          if (!doesTaskMatchQueryFilter(createdTask, filter)) return;
          const exists = prev.items.some((t) => t.id === createdTask.id);
          if (exists) return;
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
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASKS_CALENDAR_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_ANALYTICS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_DASHBOARD_QUERY_KEY });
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
      queryClient.invalidateQueries({ queryKey: TASKS_CALENDAR_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_ANALYTICS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_DASHBOARD_QUERY_KEY });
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
      queryClient.invalidateQueries({ queryKey: TASKS_CALENDAR_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_ANALYTICS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_DASHBOARD_QUERY_KEY });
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
      queryClient.invalidateQueries({ queryKey: TASKS_CALENDAR_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_ANALYTICS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_DASHBOARD_QUERY_KEY });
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
      queryClient.invalidateQueries({ queryKey: TASKS_CALENDAR_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_ANALYTICS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TASK_DASHBOARD_QUERY_KEY });
    },
  });
}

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
      } else if (result?.createdSubtask) {
        const createdSubtask = result.createdSubtask;
        queryClient.setQueriesData<PaginatedTasksResult>(
          { queryKey: KANBAN_TASKS_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              items: prev.items.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      subtasks: t.subtasks.some((s) => s.id === createdSubtask.id)
                        ? t.subtasks
                        : [...t.subtasks, createdSubtask],
                    }
                  : t
              ),
            };
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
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
            items: prev.items.map((t) =>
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
            ),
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
    onSuccess: (result, { taskId }) => {
      if (result?.updatedTask) {
        const updatedTask = result.updatedTask;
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
      } else if (result?.updatedSubtask) {
        const updatedSubtask = result.updatedSubtask;
        queryClient.setQueriesData<PaginatedTasksResult>(
          { queryKey: KANBAN_TASKS_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              items: prev.items.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      subtasks: t.subtasks.map((s) =>
                        s.id === updatedSubtask.id ? updatedSubtask : s
                      ),
                    }
                  : t
              ),
            };
          }
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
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
            items: prev.items.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    subtasks: t.subtasks.filter((s) => s.id !== subtaskId),
                  }
                : t
            ),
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
    },
  });
}
