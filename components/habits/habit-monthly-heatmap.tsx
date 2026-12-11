"use client";

import { useMemo } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Loader2,
} from "lucide-react";
import {
  buildMonthGridCells,
  formatMonthYear,
  WEEKDAY_HEADERS,
} from "@/hooks/habits/habit-calendar-helpers";
import type { CalendarMonthData } from "@/types/calendar";

interface HabitMonthlyHeatmapProps {
  viewYear: number;
  viewMonth: number;
  selectedDate: string;
  todayKey: string;
  calendarMonthData: CalendarMonthData | null;
  isLoading: boolean;
  isFetching: boolean;
  onShiftMonth: (delta: number) => void;
  onJumpToday: () => void;
  onSelectDate: (dateKey: string) => void;
}

export default function HabitMonthlyHeatmap({
  viewYear,
  viewMonth,
  selectedDate,
  todayKey,
  calendarMonthData,
  isLoading,
  isFetching,
  onShiftMonth,
  onJumpToday,
  onSelectDate,
}: HabitMonthlyHeatmapProps) {
  const cells = useMemo(
    () => buildMonthGridCells(viewYear, viewMonth, todayKey),
    [viewYear, viewMonth, todayKey]
  );

  const activeHabitsCount = calendarMonthData?.activeHabitsCount ?? 0;
  const activeDailyHabitsCount = calendarMonthData?.activeDailyHabitsCount ?? 0;
  const daysMap = calendarMonthData?.days ?? {};

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CalendarDays className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                Monthly Habit Heatmap
              </h2>
              {isFetching && (
                <Loader2 className="h-3 w-3 text-indigo-500 animate-spin" />
              )}
            </div>
            {calendarMonthData && (
              <p className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                {activeHabitsCount} active · {activeDailyHabitsCount} daily
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onJumpToday}
            className="h-7 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 hover:border-indigo-500/40 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            Today
          </button>
          <div className="flex items-center gap-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 p-0.5">
            <button
              type="button"
              onClick={() => onShiftMonth(-1)}
              aria-label="Previous month"
              className="h-6 w-6 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-[11px] font-bold text-zinc-800 dark:text-zinc-200 min-w-[104px] text-center">
              {formatMonthYear(viewYear, viewMonth)}
            </span>
            <button
              type="button"
              onClick={() => onShiftMonth(1)}
              aria-label="Next month"
              className="h-6 w-6 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Row */}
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

      {/* Calendar Cells */}
      {isLoading ? (
        <div className="grid grid-cols-7 gap-1.5 animate-pulse">
          {Array.from({ length: 35 }).map((_, idx) => (
            <div
              key={idx}
              className="h-11 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell) => {
            const dayStat = daysMap[cell.dateKey]?.habits;
            const completed = cell.isFuture ? 0 : (dayStat?.completed ?? 0);
            const totalDaily = cell.isFuture ? 0 : (dayStat?.totalDaily ?? 0);
            const hasDailyTarget = !cell.isFuture && totalDaily > 0;
            const isAllDone = hasDailyTarget && completed >= totalDaily;
            const isPartial =
              hasDailyTarget && completed > 0 && completed < totalDaily;
            const isSelected = cell.dateKey === selectedDate;

            let toneClass =
              "bg-zinc-100/85 dark:bg-zinc-800/60 border-transparent text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700";

            if (cell.isFuture) {
              toneClass =
                "bg-zinc-50/50 dark:bg-zinc-950/40 border-dashed border-zinc-200/80 dark:border-zinc-800/80 text-zinc-400 dark:text-zinc-500 hover:border-indigo-500/40";
            } else if (isAllDone) {
              toneClass =
                "bg-emerald-500 dark:bg-emerald-500/90 border-emerald-600/30 text-white shadow-xs hover:bg-emerald-600";
            } else if (isPartial) {
              toneClass =
                "bg-emerald-500/18 dark:bg-emerald-500/20 border-emerald-500/30 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/25";
            }

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                title={
                  cell.isFuture
                    ? `${cell.dateKey} — Upcoming`
                    : hasDailyTarget
                      ? `${cell.dateKey} — ${completed}/${totalDaily} daily habits completed`
                      : `${cell.dateKey} — No daily habits tracked`
                }
                className={`relative h-11 rounded-xl border px-1 py-1 flex flex-col items-center justify-between transition-all cursor-pointer ${toneClass} ${
                  !cell.inCurrentMonth ? "opacity-35" : ""
                } ${
                  isSelected
                    ? "ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-zinc-900"
                    : ""
                }`}
              >
                <span
                  className={`text-[11px] font-bold leading-none ${
                    cell.isToday
                      ? "underline decoration-2 underline-offset-2"
                      : ""
                  }`}
                >
                  {cell.dayNumber}
                </span>

                {hasDailyTarget ? (
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold leading-none">
                    {isAllDone && (
                      <Flame className="h-2.5 w-2.5 text-amber-200" />
                    )}
                    {completed}/{totalDaily}
                  </span>
                ) : (
                  <span className="text-[9px] leading-none opacity-60">·</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-800/80 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
        <span>Click any day to inspect or log habits</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-zinc-200 dark:bg-zinc-700" />
            0%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500/30 border border-emerald-500/40" />
            Partial
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
            100% 🔥
          </span>
        </div>
      </div>
    </div>
  );
}
