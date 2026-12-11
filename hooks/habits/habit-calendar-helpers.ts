import { shiftDateKey } from "@/hooks/habits/habit-mock-data";

export interface HabitCalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const WEEKDAY_HEADERS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export function parseDateKeyParts(dateKey: string): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = dateKey.split("-").map(Number);
  return {
    year: y || 2026,
    month: m || 1,
    day: d || 1,
  };
}

export function formatMonthYear(year: number, month: number): string {
  const name = MONTH_NAMES[(month - 1 + 12) % 12] ?? "";
  return `${name} ${year}`;
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const dt = new Date(Date.UTC(year, month - 1 + delta, 1));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
  };
}

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function buildMonthGridCells(
  year: number,
  month: number,
  todayKey: string
): HabitCalendarCell[] {
  const firstDayUtc = new Date(Date.UTC(year, month - 1, 1));
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDayUtc.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const totalSlots = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: HabitCalendarCell[] = [];
  for (let idx = 0; idx < totalSlots; idx += 1) {
    const dt = new Date(Date.UTC(year, month - 1, 1 - startOffset + idx));
    const cellYear = dt.getUTCFullYear();
    const cellMonth = dt.getUTCMonth() + 1;
    const cellDay = dt.getUTCDate();
    const dateKey = toDateKey(cellYear, cellMonth, cellDay);

    cells.push({
      dateKey,
      dayNumber: cellDay,
      inCurrentMonth: cellYear === year && cellMonth === month,
      isToday: dateKey === todayKey,
      isPast: dateKey < todayKey,
      isFuture: dateKey > todayKey,
    });
  }

  return cells;
}

export function recalculateHabitStreaks(
  checkedDates: string[],
  todayKey: string
): { currentStreak: number; longestStreak: number } {
  const uniqueSorted = Array.from(new Set(checkedDates))
    .filter((d) => d <= todayKey)
    .sort();

  if (uniqueSorted.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set(uniqueSorted);

  // Current streak: count backwards from today (or yesterday if today isn't checked yet)
  let currentStreak = 0;
  let cursor = dateSet.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  while (dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  // Longest streak across all recorded dates
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < uniqueSorted.length; i += 1) {
    if (shiftDateKey(uniqueSorted[i - 1], 1) === uniqueSorted[i]) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak };
}
