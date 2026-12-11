"use client";

import { useState } from "react";
import { useCalendarMonthQuery } from "@/hooks/queries/use-calendar-query";
import {
  parseDateKeyParts,
  shiftMonth,
} from "@/hooks/habits/habit-calendar-helpers";
import { calendarDateStore } from "@/store/calendar-date-store";

interface UseHabitMonthlyCalendarParams {
  selectedDate: string;
  todayKey: string;
  enabled: boolean;
}

export function useHabitMonthlyCalendar({
  selectedDate,
  todayKey,
  enabled,
}: UseHabitMonthlyCalendarParams) {
  const [monthOverride, setMonthOverride] = useState<{
    anchorSelected: string;
    year: number;
    month: number;
  } | null>(null);

  const selectedParts = parseDateKeyParts(selectedDate);
  const calendarViewYear =
    monthOverride && monthOverride.anchorSelected === selectedDate
      ? monthOverride.year
      : selectedParts.year;
  const calendarViewMonth =
    monthOverride && monthOverride.anchorSelected === selectedDate
      ? monthOverride.month
      : selectedParts.month;

  const calendarMonthQuery = useCalendarMonthQuery(
    calendarViewMonth,
    calendarViewYear,
    enabled
  );

  const handleSelectDate = (dateKey: string) => {
    setMonthOverride(null);
    calendarDateStore.selectDate(dateKey);
  };

  const handleShiftCalendarMonth = (delta: number) => {
    const next = shiftMonth(calendarViewYear, calendarViewMonth, delta);
    setMonthOverride({
      anchorSelected: selectedDate,
      year: next.year,
      month: next.month,
    });
  };

  const handleJumpCalendarToday = () => {
    setMonthOverride(null);
    calendarDateStore.selectDate(todayKey);
  };

  return {
    calendarViewYear,
    calendarViewMonth,
    calendarMonthData: calendarMonthQuery.data ?? null,
    isCalendarMonthLoading:
      calendarMonthQuery.isLoading && calendarMonthQuery.fetchStatus !== "idle",
    isCalendarMonthFetching: calendarMonthQuery.isFetching,
    refetchCalendarMonth: calendarMonthQuery.refetch,
    handleSelectDate,
    handleShiftCalendarMonth,
    handleJumpCalendarToday,
  };
}
