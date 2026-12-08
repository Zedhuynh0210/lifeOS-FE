"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarMonthQuery } from "@/hooks/queries/use-calendar-query";
import { calendarDateStore } from "@/store/calendar-date-store";
import type {
  CalendarDaySummary,
  UnifiedCalendarCell,
} from "@/types/calendar";

function formatUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildModalCalendarCells(
  year: number,
  month: number,
  todayKey: string,
  selectedDate: string,
  daysMap: Record<string, CalendarDaySummary>
): UnifiedCalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstDayOfWeek = firstOfMonth.getUTCDay();
  const leadingOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const totalCells = Math.ceil((leadingOffset + daysInMonth) / 7) * 7;

  const cells: UnifiedCalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(Date.UTC(year, month - 1, 1 - leadingOffset + i));
    const dateKey = formatUtcDateKey(cellDate);
    const inCurrentMonth =
      cellDate.getUTCFullYear() === year &&
      cellDate.getUTCMonth() + 1 === month;

    cells.push({
      dateKey,
      day: cellDate.getUTCDate(),
      inCurrentMonth,
      isToday: dateKey === todayKey,
      isSelected: dateKey === selectedDate,
      summary: daysMap[dateKey] ?? null,
    });
  }

  return cells;
}

export function useCalendarModal() {
  const router = useRouter();
  const pathname = usePathname();
  const modalRef = useRef<HTMLDivElement>(null);

  const {
    todayKey,
    selectedDate,
    calendarMonth,
    calendarYear,
    isModalOpen,
  } = useCalendarDateStore();

  const monthQuery = useCalendarMonthQuery(calendarMonth, calendarYear);
  const monthData = monthQuery.data;

  useEffect(() => {
    if (!isModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        calendarDateStore.closeModal();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (modalRef.current?.contains(target)) return;
      if (target.closest("[data-calendar-modal-trigger='true']")) return;
      calendarDateStore.closeModal();
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isModalOpen]);

  const cells = useMemo(
    () =>
      buildModalCalendarCells(
        calendarYear,
        calendarMonth,
        todayKey,
        selectedDate,
        monthData?.days ?? {}
      ),
    [calendarYear, calendarMonth, todayKey, selectedDate, monthData?.days]
  );

  const handleSelectDate = (dateKey: string) => {
    calendarDateStore.selectDate(dateKey);
    calendarDateStore.closeModal();
  };

  const handleJumpToToday = () => {
    calendarDateStore.jumpToToday();
    calendarDateStore.closeModal();
  };

  const handleOpenNoDeadline = () => {
    calendarDateStore.setTaskScopeMode("noDeadline");
    calendarDateStore.closeModal();
    if (!pathname.startsWith("/tasks")) {
      router.push("/tasks");
    }
  };

  const handlePrevMonth = () => {
    calendarDateStore.prevMonth();
  };

  const handleNextMonth = () => {
    calendarDateStore.nextMonth();
  };

  const handleClose = () => {
    calendarDateStore.closeModal();
  };

  return {
    modalRef,
    isOpen: isModalOpen,
    todayKey,
    selectedDate,
    month: calendarMonth,
    year: calendarYear,
    cells,
    noDeadlineTasksCount: monthData?.noDeadlineTasksCount ?? 0,
    isLoading: monthQuery.isLoading && monthQuery.fetchStatus !== "idle",
    isFetching: monthQuery.isFetching,
    handlePrevMonth,
    handleNextMonth,
    handleSelectDate,
    handleJumpToToday,
    handleOpenNoDeadline,
    handleClose,
  };
}

export type UseCalendarModalReturn = ReturnType<typeof useCalendarModal>;
