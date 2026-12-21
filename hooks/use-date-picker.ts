"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import { getVnDateKey } from "@/lib/date";

export const DATE_PICKER_WEEKDAYS = [
  "Mo",
  "Tu",
  "We",
  "Th",
  "Fr",
  "Sa",
  "Su",
] as const;

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function parseDateKey(value: string) {
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function formatDateKey(year: number, month: number, day: number) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

interface UseDatePickerOptions {
  min?: string;
  max?: string;
  disabled?: boolean;
}

export function useDatePicker(
  value: string,
  onChange: (value: string) => void,
  containerRef: RefObject<HTMLDivElement | null>,
  options: UseDatePickerOptions = {}
) {
  const { min, max, disabled = false } = options;
  const parsed = useMemo(() => parseDateKey(value), [value]);
  const todayKey = useMemo(() => getVnDateKey(new Date()), []);
  const todayParsed = useMemo(() => parseDateKey(todayKey)!, [todayKey]);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    () => parsed?.year ?? todayParsed.year
  );
  const [viewMonth, setViewMonth] = useState(
    () => parsed?.month ?? todayParsed.month
  );

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, containerRef]);

  const toggle = () => {
    if (disabled) return;
    if (!open) {
      const anchor = parsed ?? todayParsed;
      setViewYear(anchor.year);
      setViewMonth(anchor.month);
    }
    setOpen((prev) => !prev);
  };

  const monthLabel = new Date(viewYear, viewMonth - 1, 1).toLocaleString(
    "en-US",
    { month: "short", year: "numeric" }
  );

  const calendarCells = useMemo(() => {
    const firstDow = new Date(viewYear, viewMonth - 1, 1).getDay();
    const leadBlanks = firstDow === 0 ? 6 : firstDow - 1;
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const cells: Array<number | null> = Array(leadBlanks).fill(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateDisabled = (dateKey: string) => {
    if (min && dateKey < min) return true;
    if (max && dateKey > max) return true;
    return false;
  };

  const selectDateKey = (dateKey: string) => {
    if (isDateDisabled(dateKey)) return;
    const p = parseDateKey(dateKey);
    if (p) {
      setViewYear(p.year);
      setViewMonth(p.month);
    }
    onChange(dateKey);
    setOpen(false);
  };

  const selectDay = (day: number) => {
    selectDateKey(formatDateKey(viewYear, viewMonth, day));
  };

  const tomorrowKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return getVnDateKey(d);
  }, []);

  const display = parsed
    ? `${pad2(parsed.day)}/${pad2(parsed.month)}/${parsed.year}`
    : "";

  return {
    open,
    close: () => setOpen(false),
    toggle,
    parsed,
    todayKey,
    tomorrowKey,
    viewYear,
    viewMonth,
    monthLabel,
    calendarCells,
    prevMonth,
    nextMonth,
    isDateDisabled,
    selectDateKey,
    selectDay,
    display,
  };
}
