"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";
import { useHabitsQuery } from "@/hooks/queries/use-habits-query";
import { useHabitActions } from "@/hooks/habits/use-habit-actions";
import { useHabitMonthlyCalendar } from "@/hooks/habits/use-habit-monthly-calendar";
import {
  buildLastNDays,
  computeHabitStats,
  filterHabits,
  mapCalendarHabitToHabitItem,
} from "@/hooks/habits/habit-mock-data";
import type {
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

  const habitsQuery = useHabitsQuery({ page: 1, limit: 100 }, hasToken);
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);
  const monthlyCalendar = useHabitMonthlyCalendar({
    selectedDate,
    todayKey,
    enabled: hasToken,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [frequencyFilter, setFrequencyFilter] =
    useState<HabitFrequencyFilter>("all");
  const [statusFilter, setStatusFilter] = useState<HabitStatusFilter>("all");
  const [displayMode, setDisplayMode] = useState<HabitsDisplayMode>("grid");
  const [viewingHabitId, setViewingHabitId] = useState<string | null>(null);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/habits");
    }
  }, [isMounted, hasToken, router]);

  const habits = useMemo<HabitItem[]>(() => {
    const dayHabits = dayQuery.data?.habits ?? [];
    const listHabits = habitsQuery.data?.items ?? [];

    const mergedMap = new Map<string, HabitItem>();
    dayHabits.forEach((raw) => {
      mergedMap.set(raw.id, mapCalendarHabitToHabitItem(raw, selectedDate));
    });

    // Include paused habits from GET /habits so users can view & resume them,
    // and fallback active habits when calendar/day has not loaded yet.
    listHabits.forEach((raw) => {
      if (mergedMap.has(raw.id)) return;
      if (!raw.isActive || !dayQuery.data) {
        mergedMap.set(raw.id, mapCalendarHabitToHabitItem(raw, selectedDate));
      }
    });

    return Array.from(mergedMap.values());
  }, [dayQuery.data, habitsQuery.data, selectedDate]);

  const last7DateKeys = useMemo(
    () => buildLastNDays(selectedDate, 7),
    [selectedDate]
  );

  const stats = useMemo(
    () =>
      computeHabitStats(
        habits,
        selectedDate,
        dayQuery.data?.summary ?? null,
        monthlyCalendar.calendarMonthData
      ),
    [habits, selectedDate, dayQuery.data, monthlyCalendar.calendarMonthData]
  );

  const actions = useHabitActions({
    selectedDate,
    todayKey,
    remainingCount: stats.remainingCount,
    totalActiveCount: stats.totalActiveCount,
    onClearViewingHabit: () => setViewingHabitId(null),
  });

  const filteredHabits = useMemo(
    () => filterHabits(habits, searchQuery, frequencyFilter, statusFilter),
    [habits, searchQuery, frequencyFilter, statusFilter]
  );

  const viewingHabit = useMemo(() => {
    const base = habits.find((h) => h.id === viewingHabitId) ?? null;
    if (!base) return null;
    const extra = actions.recordedCheckInDates[base.id] ?? [];
    if (extra.length === 0) return base;
    return {
      ...base,
      checkedDates: Array.from(new Set([...base.checkedDates, ...extra])),
    };
  }, [habits, viewingHabitId, actions.recordedCheckInDates]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    frequencyFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setFrequencyFilter("all");
    setStatusFilter("all");
  };

  const handleRefresh = () => {
    habitsQuery.refetch();
    dayQuery.refetch();
    monthlyCalendar.refetchCalendarMonth();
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
      dayQuery.isFetching ||
      monthlyCalendar.isCalendarMonthFetching,
    ...monthlyCalendar,
    habits,
    filteredHabits,
    stats,
    last7DateKeys,
    searchQuery,
    setSearchQuery,
    frequencyFilter,
    setFrequencyFilter,
    statusFilter,
    setStatusFilter,
    displayMode,
    setDisplayMode,
    hasActiveFilters,
    clearFilters,
    viewingHabit,
    openDetailModal: (habit: HabitItem) => setViewingHabitId(habit.id),
    closeDetailModal: () => setViewingHabitId(null),
    ...actions,
    handleRefresh,
  };
}

export type UseHabitsPageReturn = ReturnType<typeof useHabitsPage>;
