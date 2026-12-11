import type {
  CalendarDaySummaryCounts,
  CalendarHabitItem,
  CalendarMonthData,
} from "@/types/calendar";
import type {
  HabitFrequency,
  HabitFrequencyFilter,
  HabitItem,
  HabitOverviewStats,
  HabitStatusFilter,
  HabitWeeklyPoint,
} from "@/types/habit";

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function shiftDateKey(baseDateKey: string, deltaDays: number): string {
  const [y, m, d] = baseDateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getShortDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return SHORT_DAYS[dt.getUTCDay()] ?? "";
}

export function buildLastNDays(endDateKey: string, count: number): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    result.push(shiftDateKey(endDateKey, -i));
  }
  return result;
}

export function mapCalendarHabitToHabitItem(
  item: CalendarHabitItem,
  selectedDate: string
): HabitItem {
  const freq: HabitFrequency =
    item.frequency.toUpperCase() === "WEEKLY" ? "WEEKLY" : "DAILY";

  return {
    id: item.id,
    name: item.name,
    description: item.description ?? "",
    icon: item.icon || "flame",
    color: item.color || "#6366f1",
    frequency: freq,
    targetCount: Math.max(1, Number(item.targetCount) || 1),
    currentStreak: Math.max(0, Number(item.currentStreak) || 0),
    longestStreak: Math.max(0, Number(item.longestStreak) || 0),
    isActive: item.isActive,
    status: item.status,
    isCheckedIn: Boolean(item.isCheckedIn),
    checkinCount: Math.max(
      0,
      typeof item.checkinCount === "number"
        ? item.checkinCount
        : item.isCheckedIn
          ? Math.max(1, Number(item.targetCount) || 1)
          : 0
    ),
    checkinLogId: item.checkinLogId ?? null,
    checkedDates: item.isCheckedIn ? [selectedDate] : [],
    checkedInAt: item.checkedInAt ?? null,
    createdAt: item.createdAt,
  };
}

export function computeHabitStats(
  habits: HabitItem[],
  selectedDate: string,
  daySummary?: CalendarDaySummaryCounts | null,
  monthData?: CalendarMonthData | null
): HabitOverviewStats {
  const activeHabits = habits.filter((h) => h.isActive);
  const pausedCount = habits.length - activeHabits.length;

  const fallbackCompleted = activeHabits.filter((h) => h.isCheckedIn).length;
  const fallbackTotal = activeHabits.length;

  const totalActiveCount =
    typeof daySummary?.habitsTotal === "number" && daySummary.habitsTotal >= fallbackTotal
      ? daySummary.habitsTotal
      : fallbackTotal;
  const completedCount =
    typeof daySummary?.habitsCompleted === "number"
      ? Math.min(totalActiveCount, daySummary.habitsCompleted)
      : fallbackCompleted;

  const remainingCount = Math.max(0, totalActiveCount - completedCount);
  const completionRate =
    totalActiveCount > 0
      ? Math.round((completedCount / totalActiveCount) * 100)
      : 0;

  const bestCurrentStreak = activeHabits.reduce(
    (max, h) => Math.max(max, h.currentStreak),
    0
  );
  const bestLongestStreak = habits.reduce(
    (max, h) => Math.max(max, h.longestStreak),
    0
  );

  const last7Keys = buildLastNDays(selectedDate, 7);
  const weeklyPoints: HabitWeeklyPoint[] = last7Keys.map((dateKey) => {
    const serverDay = monthData?.days?.[dateKey]?.habits;
    const done =
      dateKey === selectedDate
        ? completedCount
        : (serverDay?.completed ?? 0);
    const total =
      dateKey === selectedDate
        ? totalActiveCount
        : (serverDay?.totalDaily ?? 0);
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      dateKey,
      dayLabel: getShortDayLabel(dateKey),
      completed: done,
      total,
      percent,
      isSelected: dateKey === selectedDate,
    };
  });

  return {
    completedCount,
    totalActiveCount,
    pausedCount,
    remainingCount,
    completionRate,
    bestCurrentStreak,
    bestLongestStreak,
    weeklyPoints,
  };
}

export function filterHabits(
  habits: HabitItem[],
  searchQuery: string,
  frequencyFilter: HabitFrequencyFilter,
  statusFilter: HabitStatusFilter
): HabitItem[] {
  const q = searchQuery.trim().toLowerCase();

  return habits
    .filter((habit) => {
      if (frequencyFilter === "paused") {
        if (habit.isActive) return false;
      } else if (frequencyFilter !== "all") {
        if (!habit.isActive || habit.frequency !== frequencyFilter) return false;
      }

      if (statusFilter === "completed" && !habit.isCheckedIn) return false;
      if (statusFilter === "pending" && habit.isCheckedIn) return false;

      if (!q) return true;
      return (
        habit.name.toLowerCase().includes(q) ||
        habit.description.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.isActive !== b.isActive) {
        return Number(b.isActive) - Number(a.isActive);
      }
      if (a.isCheckedIn !== b.isCheckedIn) {
        return Number(a.isCheckedIn) - Number(b.isCheckedIn);
      }
      return b.currentStreak - a.currentStreak;
    });
}
