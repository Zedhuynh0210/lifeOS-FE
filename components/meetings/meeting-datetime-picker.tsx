"use client";

import { useRef } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from "lucide-react";
import {
  PICKER_HOURS,
  PICKER_MINUTES,
  PICKER_WEEKDAYS,
  pad2,
  useMeetingDateTimePicker,
} from "@/hooks/meetings/use-meeting-datetime-picker";

interface MeetingDateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
}

export default function MeetingDateTimePicker({
  value,
  onChange,
}: MeetingDateTimePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const picker = useMeetingDateTimePicker(value, onChange, containerRef);

  return (
    <div ref={containerRef} className="relative">
      <div
        className={`w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border text-xs font-semibold flex items-center justify-between gap-2 transition-all ${
          picker.open
            ? "border-indigo-500 ring-2 ring-indigo-500/25"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <button
          type="button"
          onClick={picker.handleToggle}
          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
        >
          <Calendar className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
          <span
            className={`truncate tabular-nums ${
              picker.display
                ? "text-zinc-900 dark:text-zinc-100"
                : "text-zinc-400 font-medium"
            }`}
          >
            {picker.display || "Select date & time..."}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Clear scheduled time"
              className="p-0.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={picker.handleToggle}
            aria-label="Toggle date time picker"
            className="text-zinc-400 cursor-pointer"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                picker.open ? "rotate-180 text-indigo-500" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {picker.open && (
        <div className="absolute left-0 mt-1.5 z-30 w-full min-w-[260px] max-w-[370px] sm:w-[370px] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-900/15 dark:shadow-black/60 p-2.5 sm:p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={picker.applyIn15Minutes}
              className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer transition-colors"
            >
              In 15m
            </button>
            <button
              type="button"
              onClick={picker.applyNextHour}
              className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer transition-colors"
            >
              Next Hour
            </button>
            <button
              type="button"
              onClick={picker.applyTomorrowMorning}
              className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer transition-colors"
            >
              Tomorrow 09:00
            </button>
          </div>

          <div className="grid grid-cols-[1fr_88px] sm:grid-cols-[1fr_104px] gap-2 sm:gap-3 pt-1 border-t border-zinc-100 dark:border-zinc-800">
            <div>
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={picker.prevMonth}
                  aria-label="Previous month"
                  className="h-7 w-7 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-extrabold text-zinc-900 dark:text-white">
                  {picker.monthLabel}
                </span>
                <button
                  type="button"
                  onClick={picker.nextMonth}
                  aria-label="Next month"
                  className="h-7 w-7 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
                {PICKER_WEEKDAYS.map((w) => (
                  <span
                    key={w}
                    className="text-[10px] font-bold text-zinc-400 py-0.5"
                  >
                    {w}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5">
                {picker.calendarCells.map((day, idx) => {
                  if (!day) return <span key={`b-${idx}`} />;
                  const cellKey = `${picker.viewYear}-${pad2(picker.viewMonth)}-${pad2(day)}`;
                  const isSelected =
                    picker.parsed?.year === picker.viewYear &&
                    picker.parsed?.month === picker.viewMonth &&
                    picker.parsed?.day === day;
                  const isToday = cellKey === picker.todayKey;
                  return (
                    <button
                      key={cellKey}
                      type="button"
                      onClick={() => picker.selectDay(day)}
                      className={`h-7 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white shadow-xs"
                          : isToday
                            ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/30"
                            : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-l border-zinc-100 dark:border-zinc-800 pl-2.5 flex flex-col">
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                <Clock className="h-3 w-3 text-indigo-500" />
                <span>Time</span>
              </div>
              <div className="grid grid-cols-2 gap-1 flex-1">
                <div className="max-h-44 overflow-y-auto custom-scrollbar space-y-0.5 pr-0.5">
                  {PICKER_HOURS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => picker.selectHour(h)}
                      className={`w-full py-1 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                        picker.activeHour === h
                          ? "bg-indigo-600 text-white"
                          : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
                <div className="max-h-44 overflow-y-auto custom-scrollbar space-y-0.5 pr-0.5">
                  {PICKER_MINUTES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => picker.selectMinute(m)}
                      className={`w-full py-1 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                        picker.activeMinute === m
                          ? "bg-indigo-600 text-white"
                          : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={picker.close}
              className="h-7 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
