import type {
  CalendarDaySummaryCounts,
  CalendarHabitItem,
  CalendarMonthData,
} from "@/types/calendar";
import type {
  HabitDashboardData,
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
  const isWeeklyCompleted = Boolean(item.isWeeklyCompleted);
  const isCheckedInToday =
    typeof item.isCheckedInToday === "boolean"
      ? item.isCheckedInToday
      : Boolean(item.isCheckedIn && !isWeeklyCompleted);
  const isCheckedIn =
    freq === "WEEKLY"
      ? Boolean(item.isCheckedIn || isWeeklyCompleted || isCheckedInToday)
      : Boolean(item.isCheckedIn);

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
    isCheckedIn,
    isCheckedInToday,
    isWeeklyCompleted,
    checkinCount: Math.max(
      0,
      typeof item.checkinCount === "number"
        ? item.checkinCount
        : isCheckedIn
          ? Math.max(1, Number(item.targetCount) || 1)
          : 0
    ),
    checkinLogId: item.checkinLogId ?? null,
    checkedDates:
      (freq === "DAILY" && isCheckedIn) || (freq === "WEEKLY" && isCheckedInToday)
        ? [selectedDate]
        : [],
    checkedInAt: item.checkedInAt ?? null,
    createdAt: item.createdAt,
  };
}

export function computeHabitStats(
  habits: HabitItem[],
  selectedDate: string,
  daySummary?: CalendarDaySummaryCounts | null,
  monthData?: CalendarMonthData | null,
  dashboard?: HabitDashboardData | null,
  isToday = false
): HabitOverviewStats {
  const activeHabits = habits.filter((h) => h.isActive);
  const dailyActiveHabits = activeHabits.filter((h) => h.frequency === "DAILY");
  const weeklyActiveHabits = activeHabits.filter(
    (h) => h.frequency === "WEEKLY"
  );
  const fallbackCompleted = activeHabits.filter((h) => h.isCheckedIn).length;
  const fallbackTotal = activeHabits.length;

  const totalHabitsCount =
    dashboard?.totalHabitsCount !== undefined
      ? dashboard.totalHabitsCount
      : habits.length;
  const pausedCount =
    dashboard !== null && dashboard !== undefined
      ? Math.max(0, dashboard.totalHabitsCount - dashboard.activeHabitsCount)
      : habits.length - activeHabits.length;

  // Combined progress (Daily + Weekly) from GET /habits/dashboard (today) or GET /calendar/day
  const totalActiveCount =
    isToday && typeof dashboard?.dailyProgress?.total === "number"
      ? dashboard.dailyProgress.total
      : typeof daySummary?.habitsTotal === "number" &&
          daySummary.habitsTotal >= fallbackTotal
        ? daySummary.habitsTotal
        : fallbackTotal;
  const completedCount =
    isToday && typeof dashboard?.dailyProgress?.completed === "number"
      ? Math.min(totalActiveCount, dashboard.dailyProgress.completed)
      : typeof daySummary?.habitsCompleted === "number"
        ? Math.min(totalActiveCount, daySummary.habitsCompleted)
        : fallbackCompleted;
  const remainingCount = Math.max(0, totalActiveCount - completedCount);
  const completionRate =
    isToday && typeof dashboard?.dailyProgress?.percentage === "number"
      ? dashboard.dailyProgress.percentage
      : totalActiveCount > 0
        ? Math.round((completedCount / totalActiveCount) * 100)
        : 0;

  // Separate Daily & Weekly breakdown
  const dailyTotalCount =
    isToday && typeof dashboard?.daily?.total === "number"
      ? dashboard.daily.total
      : dailyActiveHabits.length;
  const dailyCompletedCount =
    isToday && typeof dashboard?.daily?.completed === "number"
      ? Math.min(dailyTotalCount, dashboard.daily.completed)
      : dailyActiveHabits.filter((h) => h.isCheckedIn).length;
  const weeklyTotalCount =
    isToday && typeof dashboard?.weekly?.total === "number"
      ? dashboard.weekly.total
      : weeklyActiveHabits.length;
  const weeklyCompletedCount =
    isToday && typeof dashboard?.weekly?.completed === "number"
      ? Math.min(weeklyTotalCount, dashboard.weekly.completed)
      : weeklyActiveHabits.filter((h) => h.isWeeklyCompleted || h.isCheckedIn)
          .length;

  const fallbackTopHabit = activeHabits.reduce<HabitItem | null>(
    (best, h) => (!best || h.currentStreak > best.currentStreak ? h : best),
    null
  );
  const bestCurrentStreak =
    dashboard?.streaks?.bestCurrentStreak ??
    fallbackTopHabit?.currentStreak ??
    0;
  const bestLongestStreak =
    dashboard?.streaks?.bestLongestStreak ??
    habits.reduce((max, h) => Math.max(max, h.longestStreak), 0);
  const habitWithBestStreak =
    dashboard?.streaks?.habitWithBestStreak ?? fallbackTopHabit?.name ?? null;
  const streakUnit =
    dashboard?.streaks?.streakUnit ??
    (fallbackTopHabit?.frequency === "WEEKLY" ? "weeks" : "days");

  const dashboardWeeklyMap = new Map(
    (dashboard?.weeklyCompletions ?? []).map((item) => [
      item.date.slice(0, 10),
      item,
    ])
  );
  const dashboardWeeklyMax = Math.max(
    1,
    dashboard?.dailyProgress?.total ?? 0,
    ...(dashboard?.weeklyCompletions ?? []).map((i) => i.completedCount)
  );

  const last7Keys = buildLastNDays(selectedDate, 7);
  const weeklyPoints: HabitWeeklyPoint[] = last7Keys.map((dateKey) => {
    const serverDay = monthData?.days?.[dateKey]?.habits;
    const dashboardItem = dashboardWeeklyMap.get(dateKey);
    const done =
      dateKey === selectedDate
        ? completedCount
        : dashboardItem !== undefined
          ? dashboardItem.completedCount
          : (serverDay?.completed ?? 0);
    const serverTotal = serverDay?.total ?? serverDay?.totalDaily ?? 0;
    const total =
      dateKey === selectedDate
        ? totalActiveCount
        : serverTotal > 0
          ? serverTotal
          : dashboardItem !== undefined
            ? dashboardWeeklyMax
            : 0;
    const percent =
      total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    return {
      dateKey,
      dayLabel: getShortDayLabel(dateKey),
      completed: done,
      dailyCompleted: dashboardItem?.dailyCompletedCount,
      weeklyCompleted: dashboardItem?.weeklyCompletedCount,
      total,
      percent,
      isSelected: dateKey === selectedDate,
    };
  });

  return {
    completedCount,
    totalActiveCount,
    dailyCompletedCount,
    dailyTotalCount,
    weeklyCompletedCount,
    weeklyTotalCount,
    totalHabitsCount,
    pausedCount,
    remainingCount,
    completionRate,
    bestCurrentStreak,
    bestLongestStreak,
    habitWithBestStreak,
    streakUnit,
    dailyStreak: dashboard?.streaks?.daily,
    weeklyStreak: dashboard?.streaks?.weekly,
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
