"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";
import { calendarDateStore } from "@/store/calendar-date-store";

export type CalendarModalDayTab = "tasks" | "habits" | "notes" | "expenses";

export interface CompactCalendarCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
}

function formatUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildCompactMonthCells(
  year: number,
  month: number,
  todayKey: string,
  selectedDate: string
): CompactCalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstDayOfWeek = firstOfMonth.getUTCDay();
  const leadingOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const totalCells = Math.ceil((leadingOffset + daysInMonth) / 7) * 7;

  const cells: CompactCalendarCell[] = [];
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
    });
  }

  return cells;
}

export function useCalendarModal() {
  const router = useRouter();
  const pathname = usePathname();
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<CalendarModalDayTab>("tasks");

  const {
    todayKey,
    selectedDate,
    calendarMonth,
    calendarYear,
    isModalOpen,
  } = useCalendarDateStore();

  const dayQuery = useCalendarDayQuery(selectedDate, isModalOpen);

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
      buildCompactMonthCells(
        calendarYear,
        calendarMonth,
        todayKey,
        selectedDate
      ),
    [calendarYear, calendarMonth, todayKey, selectedDate]
  );

  const dayData = dayQuery.data;
  const dayTasks = useMemo(() => dayData?.tasks ?? [], [dayData]);
  const dayHabits = useMemo(() => dayData?.habits ?? [], [dayData]);
  const dayNotes = useMemo(() => dayData?.notes ?? [], [dayData]);
  const dayNoteFolders = useMemo(() => dayData?.noteFolders ?? [], [dayData]);
  const dayExpenses = useMemo(() => dayData?.expenses ?? [], [dayData]);
  const dayCategories = useMemo(() => dayData?.categories ?? [], [dayData]);

  const daySummary = useMemo(
    () => ({
      tasksCount: dayData?.summary.tasksCount ?? dayTasks.length,
      habitsTotal: dayData?.summary.habitsTotal ?? dayHabits.length,
      habitsCompleted:
        dayData?.summary.habitsCompleted ??
        dayHabits.filter((h) => h.isCheckedIn).length,
      notesCount: dayData?.summary.notesCount ?? dayNotes.length,
      expensesCount: dayData?.summary.expensesCount ?? dayExpenses.length,
      totalIncome: dayData?.summary.totalIncome ?? 0,
      totalExpense: dayData?.summary.totalExpense ?? 0,
      balance: dayData?.summary.balance ?? 0,
    }),
    [dayData, dayTasks.length, dayHabits, dayNotes.length, dayExpenses.length]
  );

  // Selecting a day updates the global date AND keeps the modal open so user sees /calendar/day details below
  const handleSelectDate = (dateKey: string) => {
    calendarDateStore.selectDate(dateKey);
  };

  const handleJumpToToday = () => {
    calendarDateStore.jumpToToday();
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
    activeTab,
    setActiveTab,
    dayTasks,
    dayHabits,
    dayNotes,
    dayNoteFolders,
    dayExpenses,
    dayCategories,
    daySummary,
    isDayLoading: dayQuery.isLoading && dayQuery.fetchStatus !== "idle",
    isDayFetching: dayQuery.isFetching,
    handlePrevMonth,
    handleNextMonth,
    handleSelectDate,
    handleJumpToToday,
    handleOpenNoDeadline,
    handleClose,
  };
}

export type UseCalendarModalReturn = ReturnType<typeof useCalendarModal>;
