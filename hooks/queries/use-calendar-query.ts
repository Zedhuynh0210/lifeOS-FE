"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCookie } from "@/lib/cookies";
import { calendarService } from "@/services/calendar";
import type { CalendarDayData, CalendarMonthData } from "@/types/calendar";

export const CALENDAR_MONTH_QUERY_KEY = ["calendar-month"] as const;
export const CALENDAR_DAY_QUERY_KEY = ["calendar-day"] as const;

export function useCalendarMonthQuery(
  month: number,
  year: number,
  enabled = true
) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<CalendarMonthData>({
    queryKey: [...CALENDAR_MONTH_QUERY_KEY, { month, year }],
    queryFn: () => calendarService.getCalendarMonth(month, year),
    enabled: !!token && enabled && month >= 1 && month <= 12 && year > 0,
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });
}

export function useCalendarDayQuery(date: string, enabled = true) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<CalendarDayData>({
    queryKey: [...CALENDAR_DAY_QUERY_KEY, { date }],
    queryFn: () => calendarService.getCalendarDay(date),
    enabled: !!token && enabled && Boolean(date),
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });
}
