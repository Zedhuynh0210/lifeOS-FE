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
import { habitService } from "@/services/habit";
import type { CalendarDayData, CalendarMonthData } from "@/types/calendar";
import type {
  CreateHabitPayload,
  GetHabitsParams,
  PaginatedHabitsResult,
  UpdateHabitPayload,
} from "@/types/habit";

export const HABITS_QUERY_KEY = ["api-habits"] as const;

export function useHabitsQuery(params?: GetHabitsParams, enabled = true) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const normalizedParams: GetHabitsParams = {
    page,
    limit,
    ...(params?.status ? { status: params.status } : {}),
    ...(params?.frequency ? { frequency: params.frequency } : {}),
    ...(typeof params?.isActive === "boolean"
      ? { isActive: params.isActive }
      : {}),
    ...(params?.search?.trim() ? { search: params.search.trim() } : {}),
  };

  return useQuery<PaginatedHabitsResult>({
    queryKey: [...HABITS_QUERY_KEY, normalizedParams],
    queryFn: () => habitService.getHabits(normalizedParams),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

function invalidateHabitRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: HABIT_LOGS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: HABIT_STATISTICS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: HABIT_DASHBOARD_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
}

export function useCreateHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateHabitPayload) =>
      habitService.createHabit(payload),
    onSuccess: () => {
      invalidateHabitRelatedQueries(queryClient);
    },
  });
}

export interface UpdateHabitVariables {
  id: string;
  payload: UpdateHabitPayload;
}

export function useUpdateHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateHabitVariables) =>
      habitService.updateHabit(id, payload),
    onSuccess: (updatedHabit, { id }) => {
      if (updatedHabit) {
        queryClient.setQueriesData<CalendarDayData>(
          { queryKey: CALENDAR_DAY_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            const nextHabits = prev.habits.map((h) =>
              h.id === id
                ? {
                    ...h,
                    name: updatedHabit.name,
                    description: updatedHabit.description,
                    icon: updatedHabit.icon ?? h.icon,
                    color: updatedHabit.color ?? h.color,
                    frequency: updatedHabit.frequency,
                    targetCount: updatedHabit.targetCount,
                    isActive: updatedHabit.isActive,
                  }
                : h
            );
            return { ...prev, habits: nextHabits };
          }
        );
      }
      invalidateHabitRelatedQueries(queryClient);
    },
  });
}

export interface CheckInHabitVariables {
  id: string;
  date: string;
}

interface CheckInSnapshot {
  previousDays: Array<[QueryKey, CalendarDayData | undefined]>;
  previousMonths: Array<[QueryKey, CalendarMonthData | undefined]>;
}

export function useCheckInHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, date }: CheckInHabitVariables) =>
      habitService.checkInHabit(id, date),
    onMutate: async ({ id, date }): Promise<CheckInSnapshot> => {
      await queryClient.cancelQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
      await queryClient.cancelQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });

      const previousDays = queryClient.getQueriesData<CalendarDayData>({
        queryKey: CALENDAR_DAY_QUERY_KEY,
      });
      const previousMonths = queryClient.getQueriesData<CalendarMonthData>({
        queryKey: CALENDAR_MONTH_QUERY_KEY,
      });

      const nowIso = new Date().toISOString();
      let didCompleteHabitNow = false;

      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) => {
          if (!prev || prev.date.slice(0, 10) !== date) return prev;
          let changed = false;
          const nextHabits = prev.habits.map((h) => {
            if (h.id !== id || h.isCheckedIn) return h;
            changed = true;
            const isWeekly = h.frequency.toUpperCase() === "WEEKLY";
            const nextCount = Math.min(h.targetCount, h.checkinCount + 1);
            const targetReached = nextCount >= h.targetCount;
            const nextCheckedIn = isWeekly ? true : targetReached;
            if (nextCheckedIn) didCompleteHabitNow = true;
            const nextStreak = targetReached
              ? h.currentStreak + 1
              : h.currentStreak;
            return {
              ...h,
              checkinCount: nextCount,
              isCheckedIn: nextCheckedIn,
              isCheckedInToday: isWeekly ? true : targetReached,
              isWeeklyCompleted: isWeekly ? targetReached : false,
              checkedInAt: nowIso,
              currentStreak: nextStreak,
              longestStreak: Math.max(h.longestStreak, nextStreak),
            };
          });
          if (!changed) return prev;
          const completed = nextHabits.filter((h) => h.isCheckedIn).length;
          return {
            ...prev,
            habits: nextHabits,
            summary: { ...prev.summary, habitsCompleted: completed },
          };
        }
      );

      if (didCompleteHabitNow) {
        queryClient.setQueriesData<CalendarMonthData>(
          { queryKey: CALENDAR_MONTH_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            const existing = prev.days[date]?.habits;
            const currentCompleted = existing?.completed ?? 0;
            const total =
              existing?.total ?? existing?.totalDaily ?? prev.activeHabitsCount;
            if (total <= 0) return prev;
            return {
              ...prev,
              days: {
                ...prev.days,
                [date]: {
                  expenses: prev.days[date]?.expenses ?? {
                    count: 0,
                    totalIncome: 0,
                    totalExpense: 0,
                  },
                  habits: {
                    completed: Math.min(total, currentCompleted + 1),
                    total,
                    totalDaily: total,
                  },
                },
              },
            };
          }
        );
      }

      return { previousDays, previousMonths };
    },
    onError: (_err, _vars, context) => {
      context?.previousDays?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      context?.previousMonths?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: (result, { id, date }) => {
      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) => {
          if (!prev || prev.date.slice(0, 10) !== date) return prev;
          const nextHabits = prev.habits.map((h) => {
            if (h.id !== id) return h;
            const isWeekly = h.frequency.toUpperCase() === "WEEKLY";
            const nextCount =
              result.progress !== undefined
                ? result.progress.count
                : h.checkinCount;
            const nextTarget =
              result.progress !== undefined
                ? result.progress.targetCount
                : h.targetCount;
            const targetCompleted =
              result.progress !== undefined
                ? result.progress.isCompleted
                : true;
            const currentStreak =
              result.currentStreak !== undefined
                ? result.currentStreak
                : h.currentStreak;
            const longestStreak =
              result.longestStreak !== undefined
                ? result.longestStreak
                : Math.max(h.longestStreak, currentStreak);
            return {
              ...h,
              checkinCount: nextCount,
              targetCount: nextTarget,
              isCheckedIn: isWeekly ? true : targetCompleted,
              isCheckedInToday: isWeekly ? true : targetCompleted,
              isWeeklyCompleted: isWeekly ? targetCompleted : false,
              currentStreak,
              longestStreak,
              checkinLogId: result.checkinLogId ?? h.checkinLogId,
              checkedInAt: result.checkedInAt ?? h.checkedInAt,
            };
          });
          return {
            ...prev,
            habits: nextHabits,
            summary: {
              ...prev.summary,
              habitsCompleted: nextHabits.filter((h) => h.isCheckedIn).length,
            },
          };
        }
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: HABIT_LOGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: HABIT_STATISTICS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: HABIT_DASHBOARD_QUERY_KEY });
    },
  });
}
