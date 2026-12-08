"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCookie } from "@/lib/cookies";
import { calendarService } from "@/services/calendar";
import type { CalendarDayData } from "@/types/calendar";

export const CALENDAR_DAY_QUERY_KEY = ["calendar-day"] as const;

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
