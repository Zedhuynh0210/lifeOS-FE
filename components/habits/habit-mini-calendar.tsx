"use client";

import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Loader2, Lock } from "lucide-react";
import {
  buildMonthGridCells,
  formatMonthYear,
  parseDateKeyParts,
  shiftMonth,
  WEEKDAY_HEADERS,
} from "@/hooks/habits/habit-calendar-helpers";
import { toVnDateInputValue } from "@/lib/date";
import type { HabitItem } from "@/types/habit";

interface HabitMiniCalendarProps {
  habit: HabitItem;
  selectedDate: string;
  todayKey: string;
  dailyCountsByDate?: Record<string, number>;
  isLoadingLogs?: boolean;
  isCheckingIn?: boolean;
  onToggleDate: (habit: HabitItem, dateKey: string) => void;
}

export default function HabitMiniCalendar({
  habit,
  selectedDate,
  todayKey,
  dailyCountsByDate,
  isLoadingLogs = false,
  isCheckingIn = false,
  onToggleDate,
}: HabitMiniCalendarProps) {
  const initialParts = parseDateKeyParts(selectedDate);
  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);

  const color = habit.color || "#6366f1";
  const createdDateKey = toVnDateInputValue(habit.createdAt);
  const isMultiDaily = habit.frequency === "DAILY" && habit.targetCount > 1;

  const checkedSet = useMemo(() => {
    const set = new Set(habit.checkedDates);
    if (
      habit.frequency === "WEEKLY" ? habit.isCheckedInToday : habit.isCheckedIn
    ) {
      set.add(selectedDate);
    }
    return set;
  }, [
    habit.checkedDates,
    habit.frequency,
    habit.isCheckedIn,
    habit.isCheckedInToday,
    selectedDate,
  ]);

  const cells = useMemo(
    () => buildMonthGridCells(viewYear, viewMonth, todayKey),
    [viewYear, viewMonth, todayKey]
  );

  const checkedInMonth = useMemo(
    () =>
      cells.filter((c) => c.inCurrentMonth && checkedSet.has(c.dateKey)).length,
    [cells, checkedSet]
  );

  const handleShift = (delta: number) => {
    const next = shiftMonth(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Habit Calendar
            </span>
            {isLoadingLogs && (
              <Loader2 className="h-3 w-3 animate-spin text-indigo-500" />
            )}
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {checkedInMonth} {checkedInMonth === 1 ? "day" : "days"} checked in{" "}
            {formatMonthYear(viewYear, viewMonth)}
          </p>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 p-0.5">
          <button
            type="button"
            onClick={() => handleShift(-1)}
            aria-label="Previous month"
            className="h-7 w-7 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="px-2 text-[11px] font-bold text-zinc-800 dark:text-zinc-200 min-w-[104px] text-center">
            {formatMonthYear(viewYear, viewMonth)}
          </span>
          <button
            type="button"
            onClick={() => handleShift(1)}
            aria-label="Next month"
            className="h-7 w-7 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 p-3 space-y-2">
        <div className="grid grid-cols-7 gap-1.5">
          {WEEKDAY_HEADERS.map((day) => (
            <span
              key={day}
              className="text-center text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500"
            >
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell) => {
            const countForDay =
              cell.dateKey === selectedDate
                ? Math.max(
                    habit.checkinCount,
                    dailyCountsByDate?.[cell.dateKey] ?? 0
                  )
                : (dailyCountsByDate?.[cell.dateKey] ?? 0);
            const done = !cell.isFuture && checkedSet.has(cell.dateKey);
            const isPartial =
              !cell.isFuture &&
              !done &&
              isMultiDaily &&
              countForDay > 0 &&
              countForDay < habit.targetCount;
            const isBeforeCreated =
              Boolean(createdDateKey) && cell.dateKey < createdDateKey;
            const isSelected = cell.dateKey === selectedDate;
            const lockedByWeeklyGoal =
              isSelected &&
              habit.frequency === "WEEKLY" &&
              habit.isWeeklyCompleted &&
              !done;
            const disabled =
              cell.isFuture ||
              isBeforeCreated ||
              done ||
              lockedByWeeklyGoal ||
              !habit.isActive ||
              isCheckingIn;

            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={disabled}
                onClick={() => onToggleDate(habit, cell.dateKey)}
                title={
                  cell.isFuture
                    ? `${cell.dateKey} — Locked (future date)`
                    : isBeforeCreated
                      ? `${cell.dateKey} — Before habit was created`
                      : done
                        ? `${cell.dateKey} — Already checked in`
                        : lockedByWeeklyGoal
                          ? `${cell.dateKey} — Weekly goal already completed`
                          : isPartial
                            ? `${cell.dateKey} — ${countForDay}/${habit.targetCount} completed (click for +1)`
                            : `${cell.dateKey} — Click to check in`
                }
                className={`relative h-9 rounded-lg border text-xs font-bold flex items-center justify-center transition-all ${
                  !cell.inCurrentMonth ? "opacity-35" : ""
                } ${
                  isSelected
                    ? "ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-zinc-950"
                    : ""
                } ${
                  cell.isFuture
                    ? "border-dashed border-zinc-200 dark:border-zinc-800 text-zinc-400/70 dark:text-zinc-600 cursor-not-allowed"
                    : done
                      ? "border-transparent text-white shadow-xs cursor-default"
                      : isPartial
                        ? "border-transparent text-zinc-900 dark:text-white cursor-pointer"
                        : isBeforeCreated
                          ? "border-zinc-200/50 dark:border-zinc-800/50 bg-zinc-100/40 dark:bg-zinc-900/30 text-zinc-400/60 dark:text-zinc-600 cursor-not-allowed"
                          : "border-zinc-200/70 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-300 hover:border-indigo-500/40 cursor-pointer disabled:opacity-60"
                }`}
                style={
                  done
                    ? { backgroundColor: color }
                    : isPartial
                      ? { backgroundColor: `${color}28`, borderColor: `${color}60` }
                      : undefined
                }
              >
                <span
                  className={
                    cell.isToday
                      ? "underline decoration-2 underline-offset-2"
                      : ""
                  }
                >
                  {cell.dayNumber}
                </span>
                {done && (
                  <Check className="h-2.5 w-2.5 stroke-[3] absolute top-1 right-1 opacity-85" />
                )}
                {isPartial && (
                  <span
                    className="text-[8px] font-extrabold leading-none absolute bottom-0.5 right-1"
                    style={{ color }}
                  >
                    {countForDay}/{habit.targetCount}
                  </span>
                )}
                {cell.isFuture && cell.inCurrentMonth && (
                  <Lock className="h-2.5 w-2.5 absolute top-1 right-1 opacity-40" />
                )}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500 pt-1">
          {habit.isActive
            ? "Checked-in days are highlighted and locked. Click an unchecked day (on or after creation) to check in."
            : "Resume this habit to log check-ins on the calendar."}
        </p>
      </div>
    </div>
  );
}
