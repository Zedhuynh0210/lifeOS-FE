import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import { getVnDateKey, toVnDateInputValue } from "@/lib/date";
import type { CalendarDayData } from "@/types/calendar";
import type {
  GetTasksParams,
  KanbanTask,
  PaginatedTasksResult,
} from "@/types/task";

export const KANBAN_TASKS_QUERY_KEY = ["kanban-tasks"] as const;
export const DELETED_TASKS_QUERY_KEY = ["deleted-tasks"] as const;
export const TASK_ANALYTICS_QUERY_KEY = ["task-analytics"] as const;
export const TASK_DASHBOARD_QUERY_KEY = ["task-dashboard"] as const;

export function doesTaskMatchQueryFilter(
  task: KanbanTask,
  filter?: GetTasksParams
): boolean {
  if (!filter) return true;
  if (filter.source === "meeting" && !task.meeting) return false;
  if (filter.source === "personal" && task.meeting) return false;

  if (filter.noDeadline) {
    return !toVnDateInputValue(task.deadline);
  }

  const compareKey =
    filter.dateField === "deadline"
      ? toVnDateInputValue(task.deadline)
      : toVnDateInputValue(task.createdAt) || getVnDateKey(new Date());

  if (filter.date) return compareKey === filter.date;
  if (filter.startDate && filter.endDate) {
    return (
      Boolean(compareKey) &&
      compareKey >= filter.startDate &&
      compareKey <= filter.endDate
    );
  }
  return true;
}

export async function snapshotTaskCaches(queryClient: QueryClient) {
  await queryClient.cancelQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
  await queryClient.cancelQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  const previousQueries = queryClient.getQueriesData<PaginatedTasksResult>({
    queryKey: KANBAN_TASKS_QUERY_KEY,
  });
  const previousDayQueries = queryClient.getQueriesData<CalendarDayData>({
    queryKey: CALENDAR_DAY_QUERY_KEY,
  });
  return { previousQueries, previousDayQueries };
}

export function restoreTaskCaches(
  queryClient: QueryClient,
  context?: {
    previousQueries?: Array<[QueryKey, PaginatedTasksResult | undefined]>;
    previousDayQueries?: Array<[QueryKey, CalendarDayData | undefined]>;
  }
) {
  context?.previousQueries?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
  context?.previousDayQueries?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}

export function mapTaskInCaches(
  queryClient: QueryClient,
  updater: (tasks: KanbanTask[]) => KanbanTask[]
) {
  queryClient.setQueriesData<PaginatedTasksResult>(
    { queryKey: KANBAN_TASKS_QUERY_KEY },
    (prev) => (prev ? { ...prev, items: updater(prev.items) } : prev)
  );
  queryClient.setQueriesData<CalendarDayData>(
    { queryKey: CALENDAR_DAY_QUERY_KEY },
    (prev) => (prev ? { ...prev, tasks: updater(prev.tasks) } : prev)
  );
}

export function removeTaskFromPaginatedCache(
  queryClient: QueryClient,
  queryKey: QueryKey,
  id: string
) {
  queryClient.setQueriesData<PaginatedTasksResult>({ queryKey }, (prev) => {
    if (!prev) return prev;
    if (!prev.items.some((t) => t.id === id)) return prev;
    const total = Math.max(0, prev.pagination.total - 1);
    return {
      items: prev.items.filter((t) => t.id !== id),
      pagination: {
        ...prev.pagination,
        total,
        pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
      },
    };
  });
}

export function invalidateAllTaskQueries(
  queryClient: QueryClient,
  includeDeleted = false
) {
  queryClient.invalidateQueries({ queryKey: KANBAN_TASKS_QUERY_KEY });
  if (includeDeleted) {
    queryClient.invalidateQueries({ queryKey: DELETED_TASKS_QUERY_KEY });
  }
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: TASK_ANALYTICS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: TASK_DASHBOARD_QUERY_KEY });
}
