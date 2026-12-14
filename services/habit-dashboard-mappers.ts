import type {
  GetHabitDashboardResponse,
  GetHabitStatisticsResponse,
  HabitCurrentPeriodProgress,
  HabitDashboardData,
  HabitDashboardGroupProgress,
  HabitDashboardStreakSlice,
  HabitFrequency,
  HabitStatistics,
  HabitStreakUnit,
} from "@/types/habit";

export function normalizeStreakUnit(
  rawUnit?: string,
  fallbackFreq: HabitFrequency = "DAILY"
): HabitStreakUnit {
  const lower = (rawUnit || "").toLowerCase();
  if (lower.startsWith("week")) return "weeks";
  if (lower.startsWith("day")) return "days";
  return fallbackFreq === "WEEKLY" ? "weeks" : "days";
}

function normalizeGroupProgress(
  raw: Partial<HabitDashboardGroupProgress> | undefined,
  defaultUnit: HabitStreakUnit
): HabitDashboardGroupProgress | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const total = Math.max(0, Number(raw.total) || 0);
  const completed = Math.max(0, Number(raw.completed) || 0);
  const remaining =
    typeof raw.remaining === "number"
      ? Math.max(0, raw.remaining)
      : Math.max(0, total - completed);
  const percentage =
    typeof raw.percentage === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.percentage)))
      : total > 0
        ? Math.min(100, Math.round((completed / total) * 100))
        : 0;

  return {
    total,
    completed,
    remaining,
    percentage,
    bestCurrentStreak: Math.max(0, Number(raw.bestCurrentStreak) || 0),
    bestLongestStreak: Math.max(0, Number(raw.bestLongestStreak) || 0),
    habitWithBestStreak: raw.habitWithBestStreak || null,
    streakUnit: normalizeStreakUnit(
      raw.streakUnit,
      defaultUnit === "weeks" ? "WEEKLY" : "DAILY"
    ),
  };
}

function normalizeStreakSlice(
  raw: Partial<HabitDashboardStreakSlice> | undefined,
  defaultUnit: HabitStreakUnit
): HabitDashboardStreakSlice | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  return {
    bestCurrentStreak: Math.max(0, Number(raw.bestCurrentStreak) || 0),
    bestLongestStreak: Math.max(0, Number(raw.bestLongestStreak) || 0),
    habitWithBestStreak: raw.habitWithBestStreak || null,
    streakUnit: normalizeStreakUnit(
      raw.streakUnit,
      defaultUnit === "weeks" ? "WEEKLY" : "DAILY"
    ),
  };
}

export function normalizeHabitStatistics(
  id: string,
  payload: GetHabitStatisticsResponse
): HabitStatistics {
  const raw = payload?.data;
  const freq: HabitFrequency =
    (raw?.frequency || "DAILY").toUpperCase() === "WEEKLY" ? "WEEKLY" : "DAILY";
  const rawWindow = raw?.statistics;
  const windowType: HabitFrequency =
    (rawWindow?.windowType || freq).toUpperCase() === "WEEKLY"
      ? "WEEKLY"
      : "DAILY";
  const streakUnit = normalizeStreakUnit(raw?.streakUnit, freq);
  const periodUnit = normalizeStreakUnit(rawWindow?.periodUnit, windowType);

  const total = Math.max(0, Number(rawWindow?.total) || 0);
  const completed = Math.max(0, Number(rawWindow?.completed) || 0);
  const missed = Math.max(
    0,
    typeof rawWindow?.missed === "number"
      ? rawWindow.missed
      : Math.max(0, total - completed)
  );
  const rawRate =
    typeof rawWindow?.rate === "number"
      ? rawWindow.rate
      : typeof raw?.completionRate === "number"
        ? raw.completionRate
        : total > 0
          ? Math.round((completed / total) * 100)
          : 0;
  const rate = Math.min(100, Math.max(0, Math.round(rawRate)));
  const completionRate =
    typeof raw?.completionRate === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.completionRate)))
      : rate;

  const rawPeriod = raw?.currentPeriodProgress;
  let currentPeriodProgress: HabitCurrentPeriodProgress | null = null;
  if (rawPeriod && typeof rawPeriod === "object") {
    const targetCount = Math.max(1, Number(rawPeriod.targetCount) || 1);
    const count = Math.max(0, Number(rawPeriod.count) || 0);
    const percentage =
      typeof rawPeriod.percentage === "number"
        ? Math.min(100, Math.max(0, Math.round(rawPeriod.percentage)))
        : Math.min(100, Math.round((count / targetCount) * 100));
    currentPeriodProgress = {
      period: rawPeriod.period || (freq === "WEEKLY" ? "this_week" : "today"),
      count,
      targetCount,
      isCompleted: Boolean(rawPeriod.isCompleted ?? count >= targetCount),
      percentage,
    };
  }

  return {
    habitId: raw?.habitId || id,
    name: raw?.name || "",
    frequency: freq,
    streakUnit,
    currentStreak: Math.max(0, Number(raw?.currentStreak) || 0),
    longestStreak: Math.max(0, Number(raw?.longestStreak) || 0),
    completionRate,
    currentPeriodProgress,
    statistics: { windowType, periodUnit, total, completed, missed, rate },
  };
}

export function normalizeHabitDashboard(
  payload: GetHabitDashboardResponse
): HabitDashboardData {
  const raw = payload?.data;
  const totalHabitsCount = Math.max(0, Number(raw?.totalHabitsCount) || 0);
  const activeHabitsCount = Math.max(0, Number(raw?.activeHabitsCount) || 0);

  const dailyTotal = Math.max(0, Number(raw?.dailyProgress?.total) || 0);
  const dailyCompleted = Math.max(
    0,
    Number(raw?.dailyProgress?.completed) || 0
  );
  const dailyPercentage =
    typeof raw?.dailyProgress?.percentage === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.dailyProgress.percentage)))
      : dailyTotal > 0
        ? Math.min(100, Math.round((dailyCompleted / dailyTotal) * 100))
        : 0;

  const daily = normalizeGroupProgress(raw?.daily, "days");
  const weekly = normalizeGroupProgress(raw?.weekly, "weeks");

  const dailyStreak =
    normalizeStreakSlice(raw?.streaks?.daily, "days") ??
    (daily
      ? {
          bestCurrentStreak: daily.bestCurrentStreak,
          bestLongestStreak: daily.bestLongestStreak,
          habitWithBestStreak: daily.habitWithBestStreak,
          streakUnit: daily.streakUnit,
        }
      : undefined);

  const weeklyStreak =
    normalizeStreakSlice(raw?.streaks?.weekly, "weeks") ??
    (weekly
      ? {
          bestCurrentStreak: weekly.bestCurrentStreak,
          bestLongestStreak: weekly.bestLongestStreak,
          habitWithBestStreak: weekly.habitWithBestStreak,
          streakUnit: weekly.streakUnit,
        }
      : undefined);

  const weeklyCompletions = Array.isArray(raw?.weeklyCompletions)
    ? raw.weeklyCompletions.map((item) => ({
        date: item?.date || "",
        dayName: item?.dayName || "",
        completedCount: Math.max(0, Number(item?.completedCount) || 0),
        dailyCompletedCount:
          typeof item?.dailyCompletedCount === "number"
            ? Math.max(0, item.dailyCompletedCount)
            : undefined,
        weeklyCompletedCount:
          typeof item?.weeklyCompletedCount === "number"
            ? Math.max(0, item.weeklyCompletedCount)
            : undefined,
      }))
    : [];

  const recentLogs = Array.isArray(raw?.recentLogs)
    ? raw.recentLogs
        .filter((item) => Boolean(item?.id || item?.habitId))
        .map((item, idx) => ({
          id: item.id || `${item.habitId}-${idx}`,
          habitId: item.habitId || "",
          habitName: item.habitName || "Habit",
          habitIcon: item.habitIcon || "flame",
          habitColor: item.habitColor || "#6366f1",
          checkinDate: item.checkinDate || "",
          completedAt: item.completedAt || item.checkinDate || "",
        }))
    : [];

  return {
    totalHabitsCount,
    activeHabitsCount,
    dailyProgress: {
      total: dailyTotal,
      completed: dailyCompleted,
      percentage: dailyPercentage,
    },
    daily,
    weekly,
    streaks: {
      bestCurrentStreak: Math.max(
        0,
        Number(raw?.streaks?.bestCurrentStreak) || 0
      ),
      bestLongestStreak: Math.max(
        0,
        Number(raw?.streaks?.bestLongestStreak) || 0
      ),
      habitWithBestStreak: raw?.streaks?.habitWithBestStreak || null,
      streakUnit: normalizeStreakUnit(raw?.streaks?.streakUnit, "DAILY"),
      daily: dailyStreak,
      weekly: weeklyStreak,
    },
    weeklyCompletions,
    recentLogs,
  };
}
