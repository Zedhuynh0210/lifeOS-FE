"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  DATE_PICKER_WEEKDAYS,
  formatDateKey,
} from "@/hooks/use-date-picker";

interface DatePickerPopoverProps {
  align?: "left" | "right";
  allowClear?: boolean;
  viewYear: number;
  viewMonth: number;
  monthLabel: string;
  todayKey: string;
  tomorrowKey: string;
  selectedKey: string;
  calendarCells: Array<number | null>;
  isDateDisabled: (dateKey: string) => boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (day: number) => void;
  onSelectDateKey: (dateKey: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export default function DatePickerPopover({
  align = "left",
  allowClear = true,
  viewYear,
  viewMonth,
  monthLabel,
  todayKey,
  tomorrowKey,
  selectedKey,
  calendarCells,
  isDateDisabled,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
  onSelectDateKey,
  onClear,
  onClose,
}: DatePickerPopoverProps) {
  const todayDisabled = isDateDisabled(todayKey);
  const tomorrowDisabled = isDateDisabled(tomorrowKey);

  return (
    <div
      className={`absolute ${
        align === "right" ? "right-0" : "left-0"
      } top-full mt-1.5 z-40 w-[min(268px,calc(100vw-2rem))] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-900/15 dark:shadow-black/60 p-3 space-y-2.5`}
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={todayDisabled}
          onClick={() => onSelectDateKey(todayKey)}
          className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Today
        </button>
        <button
          type="button"
          disabled={tomorrowDisabled}
          onClick={() => onSelectDateKey(tomorrowKey)}
          className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Tomorrow
        </button>
      </div>

      <div className="pt-1 border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="h-7 w-7 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-extrabold text-zinc-900 dark:text-white">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="h-7 w-7 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
          {DATE_PICKER_WEEKDAYS.map((w) => (
            <span
              key={w}
              className="text-[10px] font-bold text-zinc-400 py-0.5"
            >
              {w}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {calendarCells.map((day, idx) => {
            if (!day) return <span key={`b-${idx}`} />;
            const cellKey = formatDateKey(viewYear, viewMonth, day);
            const isSelected = cellKey === selectedKey;
            const isToday = cellKey === todayKey;
            const disabled = isDateDisabled(cellKey);
            return (
              <button
                key={cellKey}
                type="button"
                disabled={disabled}
                onClick={() => onSelectDay(day)}
                className={`h-7 rounded-lg text-[11px] font-bold transition-colors ${
                  disabled
                    ? "text-zinc-300 dark:text-zinc-700 cursor-not-allowed"
                    : isSelected
                      ? "bg-indigo-600 text-white shadow-xs cursor-pointer"
                      : isToday
                        ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/30 cursor-pointer"
                        : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
        {allowClear ? (
          <button
            type="button"
            onClick={onClear}
            className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            Clear
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onClose}
          className="h-7 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
