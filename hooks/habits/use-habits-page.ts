"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  buildClientPagination,
  DEFAULT_PAGE_LIMIT,
} from "@/components/ui/pagination";
import { getCookie } from "@/lib/cookies";
import { toVnDateInputValue } from "@/lib/date";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";
import {
  useHabitDashboardQuery,
  useHabitLogsQuery,
} from "@/hooks/queries/use-habit-logs-query";
import { useHabitsQuery } from "@/hooks/queries/use-habits-query";
import { useHabitActions } from "@/hooks/habits/use-habit-actions";
import { useHabitDetailState } from "@/hooks/habits/use-habit-detail-state";
import { useHabitMonthlyCalendar } from "@/hooks/habits/use-habit-monthly-calendar";
import {
  getCompletedDateKeysForHabit,
  groupHabitLogsByHabitAndDate,
} from "@/services/habit-logs";
import {
  buildLastNDays,
  computeHabitStats,
  filterHabits,
  mapCalendarHabitToHabitItem,
} from "@/hooks/habits/habit-mock-data";
import type {
  GetHabitsParams,
  HabitDateMode,
  HabitFrequencyFilter,
  HabitItem,
  HabitsDisplayMode,
  HabitStatusFilter,
} from "@/types/habit";

export function useHabitsPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { selectedDate, todayKey } = useCalendarDateStore();
  const dateMode: HabitDateMode =
    selectedDate > todayKey
      ? "future"
      : selectedDate < todayKey
        ? "past"
        : "today";

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [frequencyFilter, setFrequencyFilter] =
    useState<HabitFrequencyFilter>("all");
  const [statusFilter, setStatusFilter] = useState<HabitStatusFilter>("all");
  const [displayMode, setDisplayMode] = useState<HabitsDisplayMode>("grid");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const habitListParams = useMemo<GetHabitsParams>(() => {
    const params: GetHabitsParams = { page, limit: DEFAULT_PAGE_LIMIT };
    if (frequencyFilter === "DAILY" || frequencyFilter === "WEEKLY") {
      params.frequency = frequencyFilter;
      params.isActive = true;
    } else if (frequencyFilter === "paused") {
      params.isActive = false;
    }
    if (debouncedSearch) {
      params.search = debouncedSearch;
    }
    return params;
  }, [page, frequencyFilter, debouncedSearch]);

  const habitsQuery = useHabitsQuery(habitListParams, hasToken);
  const dashboardQuery = useHabitDashboardQuery(hasToken);
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);
  const monthlyCalendar = useHabitMonthlyCalendar({
    selectedDate,
    todayKey,
    enabled: hasToken,
  });

  const last7DateKeys = useMemo(
    () => buildLastNDays(selectedDate, 7),
    [selectedDate]
  );

  const recentLogsQuery = useHabitLogsQuery(
    {
      startDate: last7DateKeys[0],
      endDate: last7DateKeys[last7DateKeys.length - 1],
    },
    hasToken && last7DateKeys.length > 0
  );

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/habits");
    }
  }, [isMounted, hasToken, router]);

  const recentCountsByHabit = useMemo(
    () => groupHabitLogsByHabitAndDate(recentLogsQuery.data ?? []),
    [recentLogsQuery.data]
  );

  const habits = useMemo<HabitItem[]>(() => {
    const dayHabits = dayQuery.data?.habits ?? [];
    const dayMap = new Map(dayHabits.map((h) => [h.id, h]));
    const listHabits = habitsQuery.data?.items ?? [];

    const sourceList = listHabits.length > 0 || habitsQuery.data
      ? listHabits.map((raw) => dayMap.get(raw.id) ?? raw)
      : dayHabits;

    const filteredForDate =
      dateMode === "past"
        ? sourceList.filter((raw) => {
            if (dayMap.has(raw.id)) return true;
            const createdKey = toVnDateInputValue(raw.createdAt);
            return !createdKey || createdKey <= selectedDate;
          })
        : sourceList;

    return filteredForDate.map((raw) => {
      const base = mapCalendarHabitToHabitItem(raw, selectedDate);
      const logDates = getCompletedDateKeysForHabit(
        recentCountsByHabit[base.id],
        base.frequency,
        base.targetCount
      );
      if (logDates.length === 0) return base;
      return {
        ...base,
        checkedDates: Array.from(new Set([...base.checkedDates, ...logDates])),
      };
    });
  }, [dayQuery.data, habitsQuery.data, dateMode, selectedDate, recentCountsByHabit]);

  const dayHabitsForStats = useMemo<HabitItem[]>(
    () =>
      (dayQuery.data?.habits ?? []).map((raw) =>
        mapCalendarHabitToHabitItem(raw, selectedDate)
      ),
    [dayQuery.data, selectedDate]
  );

  const stats = useMemo(
    () =>
      computeHabitStats(
        dayHabitsForStats.length > 0 ? dayHabitsForStats : habits,
        selectedDate,
        dayQuery.data?.summary ?? null,
        monthlyCalendar.calendarMonthData,
        dashboardQuery.data ?? null,
        dateMode === "today"
      ),
    [
      dayHabitsForStats,
      habits,
      selectedDate,
      dayQuery.data,
      monthlyCalendar.calendarMonthData,
      dashboardQuery.data,
      dateMode,
    ]
  );

  const detailRef = { close: () => {} };
  const actions = useHabitActions({
    selectedDate,
    todayKey,
    remainingCount: stats.remainingCount,
    totalActiveCount: stats.totalActiveCount,
    onClearViewingHabit: () => detailRef.close(),
  });

  const allKnownHabits = useMemo(() => {
    const map = new Map<string, HabitItem>();
    dayHabitsForStats.forEach((h) => map.set(h.id, h));
    habits.forEach((h) => map.set(h.id, h));
    return Array.from(map.values());
  }, [dayHabitsForStats, habits]);

  const detail = useHabitDetailState({
    habits: allKnownHabits,
    recordedCheckInDates: actions.recordedCheckInDates,
    enabled: hasToken,
  });
  detailRef.close = detail.closeDetailModal;

  const filteredHabits = useMemo(
    () => filterHabits(habits, searchQuery, frequencyFilter, statusFilter),
    [habits, searchQuery, frequencyFilter, statusFilter]
  );

  const pagination = useMemo(
    () =>
      habitsQuery.data?.pagination ??
      buildClientPagination(filteredHabits.length, page, DEFAULT_PAGE_LIMIT),
    [habitsQuery.data, filteredHabits.length, page]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    frequencyFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setFrequencyFilter("all");
    setStatusFilter("all");
    setPage(1);
  };

  const handleRefresh = () => {
    habitsQuery.refetch();
    dashboardQuery.refetch();
    dayQuery.refetch();
    recentLogsQuery.refetch();
    monthlyCalendar.refetchCalendarMonth();
    detail.refetchDetail();
  };

  return {
    isCheckingAuth,
    selectedDate,
    todayKey,
    dateMode,
    isLoadingDay:
      (dayQuery.isLoading && dayQuery.fetchStatus !== "idle") ||
      (habitsQuery.isLoading && habitsQuery.fetchStatus !== "idle"),
    isFetchingAny:
      habitsQuery.isFetching ||
      dashboardQuery.isFetching ||
      dayQuery.isFetching ||
      recentLogsQuery.isFetching ||
      monthlyCalendar.isCalendarMonthFetching,
    isFetchingHabits: habitsQuery.isFetching,
    ...monthlyCalendar,
    habits,
    filteredHabits,
    pagination,
    handlePageChange: (nextPage: number) =>
      setPage(Math.min(Math.max(1, nextPage), pagination.pages)),
    stats,
    recentDashboardLogs: dashboardQuery.data?.recentLogs ?? [],
    last7DateKeys,
    searchQuery,
    setSearchQuery: (val: string) => {
      setSearchQuery(val);
      setPage(1);
    },
    frequencyFilter,
    setFrequencyFilter: (val: HabitFrequencyFilter) => {
      setFrequencyFilter(val);
      setPage(1);
    },
    statusFilter,
    setStatusFilter: (val: HabitStatusFilter) => {
      setStatusFilter(val);
      setPage(1);
    },
    displayMode,
    setDisplayMode,
    hasActiveFilters,
    clearFilters,
    ...detail,
    ...actions,
    handleRefresh,
  };
}

export type UseHabitsPageReturn = ReturnType<typeof useHabitsPage>;
