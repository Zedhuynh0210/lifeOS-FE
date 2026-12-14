"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import {
  CALENDAR_DAY_QUERY_KEY,
  CALENDAR_MONTH_QUERY_KEY,
} from "@/hooks/queries/use-calendar-query";
import {
  HABIT_DASHBOARD_QUERY_KEY,
  HABIT_LOGS_QUERY_KEY,
  HABIT_STATISTICS_QUERY_KEY,
} from "@/hooks/queries/use-habit-logs-query";
import { HABITS_QUERY_KEY } from "@/hooks/queries/use-habits-query";
import { habitService } from "@/services/habit";
import type { CalendarDayData } from "@/types/calendar";
import type { PaginatedHabitsResult } from "@/types/habit";

export const DELETED_HABITS_QUERY_KEY = ["habits-deleted"] as const;

function removeHabitFromPaginated(
  queryClient: ReturnType<typeof useQueryClient>,
  queryKey: QueryKey,
  id: string
) {
  queryClient.setQueriesData<PaginatedHabitsResult>({ queryKey }, (prev) => {
    if (!prev || !Array.isArray(prev.items)) return prev;
    const nextItems = prev.items.filter((h) => h.id !== id);
    if (nextItems.length === prev.items.length) return prev;
    const total = Math.max(0, prev.pagination.total - 1);
    return {
      items: nextItems,
      pagination: {
        ...prev.pagination,
        total,
        pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
      },
    };
  });
}

function invalidateAllHabitTrashQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: DELETED_HABITS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: HABIT_LOGS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: HABIT_STATISTICS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: HABIT_DASHBOARD_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
}

export function useDeletedHabitsQuery(
  page = 1,
  limit = DEFAULT_PAGE_LIMIT,
  enabled = true
) {
  return useQuery<PaginatedHabitsResult>({
    queryKey: [...DELETED_HABITS_QUERY_KEY, { page, limit }],
    queryFn: () => habitService.getDeletedHabits(page, limit),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useDeleteHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => habitService.deleteHabit(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: HABITS_QUERY_KEY });
      await queryClient.cancelQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });

      const previousHabits = queryClient.getQueriesData<PaginatedHabitsResult>({
        queryKey: HABITS_QUERY_KEY,
      });
      const previousDays = queryClient.getQueriesData<CalendarDayData>({
        queryKey: CALENDAR_DAY_QUERY_KEY,
      });

      removeHabitFromPaginated(queryClient, HABITS_QUERY_KEY, id);
      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) => {
          if (!prev || !Array.isArray(prev.habits)) return prev;
          const nextHabits = prev.habits.filter((h) => h.id !== id);
          if (nextHabits.length === prev.habits.length) return prev;
          return {
            ...prev,
            habits: nextHabits,
            summary: {
              ...prev.summary,
              habitsTotal: nextHabits.length,
              habitsCompleted: nextHabits.filter((h) => h.isCheckedIn).length,
            },
          };
        }
      );

      return { previousHabits, previousDays };
    },
    onError: (_err, _id, context) => {
      context?.previousHabits?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      context?.previousDays?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => invalidateAllHabitTrashQueries(queryClient),
  });
}

export function useRestoreHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => habitService.restoreHabit(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: DELETED_HABITS_QUERY_KEY });
      const previousDeleted = queryClient.getQueriesData<PaginatedHabitsResult>(
        { queryKey: DELETED_HABITS_QUERY_KEY }
      );
      removeHabitFromPaginated(queryClient, DELETED_HABITS_QUERY_KEY, id);
      return { previousDeleted };
    },
    onError: (_err, _id, context) => {
      context?.previousDeleted?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => invalidateAllHabitTrashQueries(queryClient),
  });
}

export function usePurgeHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => habitService.purgeHabit(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: DELETED_HABITS_QUERY_KEY });
      const previousDeleted = queryClient.getQueriesData<PaginatedHabitsResult>(
        { queryKey: DELETED_HABITS_QUERY_KEY }
      );
      removeHabitFromPaginated(queryClient, DELETED_HABITS_QUERY_KEY, id);
      return { previousDeleted };
    },
    onError: (_err, _id, context) => {
      context?.previousDeleted?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: DELETED_HABITS_QUERY_KEY });
    },
  });
}
