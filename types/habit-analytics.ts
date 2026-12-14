import type { HabitFrequency, HabitStreakUnit } from "@/types/habit";

export interface HabitStatisticsWindow {
  windowType: HabitFrequency;
  periodUnit: HabitStreakUnit;
  total: number;
  completed: number;
  missed: number;
  rate: number;
}

export interface HabitCurrentPeriodProgress {
  period: "today" | "this_week" | string;
  count: number;
  targetCount: number;
  isCompleted: boolean;
  percentage: number;
}

export interface HabitStatistics {
  habitId: string;
  name: string;
  frequency: HabitFrequency;
  streakUnit: HabitStreakUnit;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  currentPeriodProgress?: HabitCurrentPeriodProgress | null;
  statistics: HabitStatisticsWindow;
}

export interface GetHabitStatisticsResponse {
  success?: boolean;
  message?: string;
  data?: Partial<HabitStatistics> & {
    statistics?: Partial<HabitStatisticsWindow>;
    currentPeriodProgress?: Partial<HabitCurrentPeriodProgress>;
  };
}

export interface HabitDashboardDailyProgress {
  total: number;
  completed: number;
  percentage: number;
}

export interface HabitDashboardGroupProgress {
  total: number;
  completed: number;
  remaining: number;
  percentage: number;
  bestCurrentStreak: number;
  bestLongestStreak: number;
  habitWithBestStreak: string | null;
  streakUnit: HabitStreakUnit;
}

export interface HabitDashboardStreakSlice {
  bestCurrentStreak: number;
  bestLongestStreak: number;
  habitWithBestStreak: string | null;
  streakUnit: HabitStreakUnit;
}

export interface HabitDashboardStreaks {
  bestCurrentStreak: number;
  bestLongestStreak: number;
  habitWithBestStreak: string | null;
  streakUnit: HabitStreakUnit;
  daily?: HabitDashboardStreakSlice;
  weekly?: HabitDashboardStreakSlice;
}

export interface HabitDashboardWeeklyItem {
  date: string;
  dayName: string;
  completedCount: number;
  dailyCompletedCount?: number;
  weeklyCompletedCount?: number;
}

export interface HabitDashboardRecentLog {
  id: string;
  habitId: string;
  habitName: string;
  habitIcon: string;
  habitColor: string;
  checkinDate: string;
  completedAt: string;
}

export interface HabitDashboardData {
  totalHabitsCount: number;
  activeHabitsCount: number;
  dailyProgress: HabitDashboardDailyProgress;
  daily?: HabitDashboardGroupProgress;
  weekly?: HabitDashboardGroupProgress;
  streaks: HabitDashboardStreaks;
  weeklyCompletions: HabitDashboardWeeklyItem[];
  recentLogs: HabitDashboardRecentLog[];
}

export interface GetHabitDashboardResponse {
  success?: boolean;
  message?: string;
  data?: Partial<HabitDashboardData>;
}

export interface HabitWeeklyPoint {
  dateKey: string;
  dayLabel: string;
  completed: number;
  dailyCompleted?: number;
  weeklyCompleted?: number;
  total: number;
  percent: number;
  isSelected: boolean;
}

export interface HabitOverviewStats {
  completedCount: number;
  totalActiveCount: number;
  dailyCompletedCount: number;
  dailyTotalCount: number;
  weeklyCompletedCount: number;
  weeklyTotalCount: number;
  totalHabitsCount?: number;
  pausedCount: number;
  remainingCount: number;
  completionRate: number;
  bestCurrentStreak: number;
  bestLongestStreak: number;
  habitWithBestStreak?: string | null;
  streakUnit: HabitStreakUnit;
  dailyStreak?: HabitDashboardStreakSlice;
  weeklyStreak?: HabitDashboardStreakSlice;
  weeklyPoints: HabitWeeklyPoint[];
}
