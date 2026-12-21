"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";

export const PICKER_WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
export const PICKER_HOURS = Array.from({ length: 24 }, (_, i) =>
  String(i).padStart(2, "0")
);
export const PICKER_MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, "0")
);

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function parseLocalDateTime(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: match[4],
    minute: match[5],
  };
}

function buildValue(
  year: number,
  month: number,
  day: number,
  hour: string,
  minute: string
) {
  return `${year}-${pad2(month)}-${pad2(day)}T${hour}:${minute}`;
}

export function useMeetingDateTimePicker(
  value: string,
  onChange: (value: string) => void,
  containerRef: RefObject<HTMLDivElement | null>
) {
  const parsed = useMemo(() => parseLocalDateTime(value), [value]);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    () => parsed?.year ?? new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    () => parsed?.month ?? new Date().getMonth() + 1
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

  const handleToggle = () => {
    if (!open && parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
    setOpen((prev) => !prev);
  };

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;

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

  const activeHour = parsed?.hour ?? pad2(today.getHours());
  const activeMinute = parsed?.minute ?? "00";

  const selectDay = (day: number) => {
    onChange(buildValue(viewYear, viewMonth, day, activeHour, activeMinute));
  };

  const selectHour = (hour: string) => {
    const y = parsed?.year ?? today.getFullYear();
    const m = parsed?.month ?? today.getMonth() + 1;
    const d = parsed?.day ?? today.getDate();
    onChange(buildValue(y, m, d, hour, activeMinute));
  };

  const selectMinute = (minute: string) => {
    const y = parsed?.year ?? today.getFullYear();
    const m = parsed?.month ?? today.getMonth() + 1;
    const d = parsed?.day ?? today.getDate();
    onChange(buildValue(y, m, d, activeHour, minute));
  };

  const applyPreset = (date: Date) => {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    setViewYear(y);
    setViewMonth(m);
    onChange(buildValue(y, m, d, pad2(date.getHours()), pad2(date.getMinutes())));
  };

  const applyIn15Minutes = () => {
    const d = new Date(Date.now() + 15 * 60 * 1000);
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
    applyPreset(d);
  };

  const applyNextHour = () => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    applyPreset(d);
  };

  const applyTomorrowMorning = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    applyPreset(d);
  };

  const display = parsed
    ? `${pad2(parsed.day)}/${pad2(parsed.month)}/${parsed.year} · ${parsed.hour}:${parsed.minute}`
    : "";

  return {
    open,
    close: () => setOpen(false),
    handleToggle,
    parsed,
    viewYear,
    viewMonth,
    monthLabel,
    todayKey,
    calendarCells,
    prevMonth,
    nextMonth,
    activeHour,
    activeMinute,
    selectDay,
    selectHour,
    selectMinute,
    applyIn15Minutes,
    applyNextHour,
    applyTomorrowMorning,
    display,
  };
}
