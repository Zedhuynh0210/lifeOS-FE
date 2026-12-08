"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_CALENDAR_DATE_SNAPSHOT,
  calendarDateStore,
  type CalendarDateSnapshot,
} from "@/store/calendar-date-store";

export function useCalendarDateStore(): CalendarDateSnapshot {
  return useSyncExternalStore(
    (listener) => calendarDateStore.subscribe(listener),
    () => calendarDateStore.getSnapshot(),
    () => SERVER_CALENDAR_DATE_SNAPSHOT
  );
}
