"use client";

import { useMemo, useState } from "react";
import {
  useHabitLogsQuery,
  useHabitStatisticsQuery,
} from "@/hooks/queries/use-habit-logs-query";
import {
  getCompletedDateKeysForHabit,
  groupHabitLogsByHabitAndDate,
} from "@/services/habit-logs";
import type { HabitItem } from "@/types/habit";

interface UseHabitDetailStateParams {
  habits: HabitItem[];
  recordedCheckInDates: Record<string, string[]>;
  enabled: boolean;
}

export function useHabitDetailState({
  habits,
  recordedCheckInDates,
  enabled,
}: UseHabitDetailStateParams) {
  const [viewingHabitId, setViewingHabitId] = useState<string | null>(null);

  const logsQuery = useHabitLogsQuery(
    { habitId: viewingHabitId ?? undefined },
    enabled && Boolean(viewingHabitId)
  );

  const statsQuery = useHabitStatisticsQuery(
    viewingHabitId,
    enabled && Boolean(viewingHabitId)
  );

  const viewingHabitLogs = useMemo(
    () => (viewingHabitId ? (logsQuery.data ?? []) : []),
    [viewingHabitId, logsQuery.data]
  );

  const viewingHabitCountsByDate = useMemo<Record<string, number>>(() => {
    if (!viewingHabitId) return {};
    const grouped = groupHabitLogsByHabitAndDate(viewingHabitLogs);
    return grouped[viewingHabitId] ?? {};
  }, [viewingHabitId, viewingHabitLogs]);

  const viewingHabit = useMemo(() => {
    const base = habits.find((h) => h.id === viewingHabitId) ?? null;
    if (!base) return null;
    const extra = recordedCheckInDates[base.id] ?? [];
    const logCompletedDates = getCompletedDateKeysForHabit(
      viewingHabitCountsByDate,
      base.frequency,
      base.targetCount
    );
    return {
      ...base,
      checkedDates: Array.from(
        new Set([...base.checkedDates, ...logCompletedDates, ...extra])
      ),
    };
  }, [habits, viewingHabitId, recordedCheckInDates, viewingHabitCountsByDate]);

  const refetchDetail = () => {
    if (!viewingHabitId) return;
    logsQuery.refetch();
    statsQuery.refetch();
  };

  return {
    viewingHabit,
    viewingHabitLogs,
    viewingHabitCountsByDate,
    viewingHabitStats: viewingHabitId ? (statsQuery.data ?? null) : null,
    isLoadingViewingLogs: logsQuery.isLoading && logsQuery.fetchStatus !== "idle",
    isLoadingViewingStats:
      statsQuery.isLoading && statsQuery.fetchStatus !== "idle",
    openDetailModal: (habit: HabitItem) => setViewingHabitId(habit.id),
    openDetailModalById: (habitId: string) => setViewingHabitId(habitId),
    closeDetailModal: () => setViewingHabitId(null),
    refetchDetail,
  };
}
