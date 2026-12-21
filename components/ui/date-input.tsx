"use client";

import { useRef } from "react";
import { Calendar, ChevronDown, X } from "lucide-react";
import DatePickerPopover from "@/components/ui/date-picker-popover";
import { useDatePicker } from "@/hooks/use-date-picker";

interface DateInputProps {
  id?: string;
  value: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  allowClear?: boolean;
  align?: "left" | "right";
  placeholder?: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  inputClassName?: string;
}

export default function DateInput({
  id,
  value,
  min,
  max,
  disabled = false,
  allowClear = false,
  align = "left",
  placeholder = "dd/mm/yyyy",
  onChange,
  ariaLabel,
  className = "",
  inputClassName = "",
}: DateInputProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const picker = useDatePicker(value, onChange, containerRef, {
    min,
    max,
    disabled,
  });

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      <div
        className={`w-full h-8 px-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/80 border text-xs font-medium flex items-center justify-between gap-1.5 transition-all ${
          picker.open
            ? "border-indigo-500 ring-2 ring-indigo-500/25"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        } ${disabled ? "opacity-60" : ""} ${inputClassName}`}
      >
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel || "Select date"}
          aria-expanded={picker.open}
          onClick={picker.toggle}
          className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer disabled:cursor-not-allowed"
        >
          <Calendar className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
          <span
            className={`truncate tabular-nums ${
              picker.display
                ? "text-zinc-900 dark:text-zinc-100"
                : "text-zinc-400 font-normal"
            }`}
          >
            {picker.display || placeholder}
          </span>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          {allowClear && value && !disabled && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Clear date"
              className="p-0.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={picker.toggle}
            aria-label="Open calendar picker"
            className="text-zinc-400 cursor-pointer disabled:cursor-not-allowed"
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
        <DatePickerPopover
          align={align}
          allowClear={allowClear}
          viewYear={picker.viewYear}
          viewMonth={picker.viewMonth}
          monthLabel={picker.monthLabel}
          todayKey={picker.todayKey}
          tomorrowKey={picker.tomorrowKey}
          selectedKey={value}
          calendarCells={picker.calendarCells}
          isDateDisabled={picker.isDateDisabled}
          onPrevMonth={picker.prevMonth}
          onNextMonth={picker.nextMonth}
          onSelectDay={picker.selectDay}
          onSelectDateKey={picker.selectDateKey}
          onClear={() => {
            onChange("");
            picker.close();
          }}
          onClose={picker.close}
        />
      )}
    </div>
  );
}
