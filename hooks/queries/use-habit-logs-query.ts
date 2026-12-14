"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { habitLogService } from "@/services/habit-logs";
import type {
  GetHabitLogsParams,
  HabitDashboardData,
  HabitLogItem,
  HabitStatistics,
} from "@/types/habit";

export const HABIT_LOGS_QUERY_KEY = ["habit-logs"] as const;
export const HABIT_STATISTICS_QUERY_KEY = ["habit-statistics"] as const;
export const HABIT_DASHBOARD_QUERY_KEY = ["habit-dashboard"] as const;

export function useHabitLogsQuery(
  params?: GetHabitLogsParams,
  enabled = true
) {
  const normalizedParams: GetHabitLogsParams = {
    ...(params?.habitId ? { habitId: params.habitId } : {}),
    ...(params?.startDate ? { startDate: params.startDate } : {}),
    ...(params?.endDate ? { endDate: params.endDate } : {}),
  };

  return useQuery<HabitLogItem[]>({
    queryKey: [...HABIT_LOGS_QUERY_KEY, normalizedParams],
    queryFn: () => habitLogService.getHabitLogs(normalizedParams),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useHabitStatisticsQuery(
  habitId?: string | null,
  enabled = true
) {
  return useQuery<HabitStatistics>({
    queryKey: [...HABIT_STATISTICS_QUERY_KEY, habitId ?? ""],
    queryFn: () => habitLogService.getHabitStatistics(habitId!),
    enabled: enabled && Boolean(habitId),
    staleTime: 30 * 1000,
  });
}

export function useHabitDashboardQuery(enabled = true) {
  return useQuery<HabitDashboardData>({
    queryKey: HABIT_DASHBOARD_QUERY_KEY,
    queryFn: () => habitLogService.getHabitDashboard(),
    enabled,
    staleTime: 30 * 1000,
  });
}
