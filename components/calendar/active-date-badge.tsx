"use client";

import { formatVnDateKeyToDisplay } from "@/lib/date";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";

export default function ActiveDateBadge() {
  const { selectedDate, todayKey } = useCalendarDateStore();
  const formatted = formatVnDateKeyToDisplay(selectedDate);
  const label =
    selectedDate === todayKey ? `Hôm nay • ${formatted}` : `Ngày ${formatted}`;

  return (
    <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
      {label}
    </span>
  );
}
