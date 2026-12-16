import {
  formatVnDateKeyToDisplay,
  formatVnDeadlineBadge,
} from "@/lib/date";
import type { ExpenseDashboardData } from "@/types/expense";
import type { HabitDashboardData } from "@/types/habit";
import type {
  DashboardRecentTask,
  DashboardUpcomingTask,
  TaskAnalytics,
  TaskDashboardData,
  TaskPriority,
} from "@/types/task";

export type DashboardStatId = "tasks" | "habits" | "notes" | "expenses";

export interface DashboardStatItem {
  id: DashboardStatId;
  label: string;
  value: string;
  subtext: string;
  progress: number;
  href: string;
}

export type StatusBreakdownKey =
  | "todo"
  | "inProgress"
  | "inReview"
  | "completed";

export interface StatusBreakdownItem {
  key: StatusBreakdownKey;
  label: string;
  count: number;
  percent: number;
}

export interface PriorityBreakdownItem {
  key: TaskPriority;
  label: string;
  count: number;
  percent: number;
}

export interface WeeklyCompletionBar {
  date: string;
  formattedDate: string;
  dayName: string;
  shortDay: string;
  completedCount: number;
  dailyCompletedCount?: number;
  weeklyCompletedCount?: number;
  heightPercent: number;
  isPeak: boolean;
}

export interface UpcomingTaskItem extends DashboardUpcomingTask {
  deadlineBadge: ReturnType<typeof formatVnDeadlineBadge>;
}

export interface RecentTaskItem extends DashboardRecentTask {
  updatedLabel: string | null;
}

export interface TaskOverviewSummary {
  totalTasks: number;
  todoCount: number;
  inProgressCount: number;
  inReviewCount: number;
  completedCount: number;
  overdueCount: number;
  completionRate: number;
  completionRateDisplay: string;
}

function abbreviateDayName(dayName: string): string {
  const normalized = dayName.trim().toLowerCase();
  if (normalized.includes("hai") || normalized === "monday" || normalized === "mon") return "Mon";
  if (normalized.includes("ba") || normalized === "tuesday" || normalized === "tue") return "Tue";
  if (normalized.includes("tư") || normalized.includes("tu") || normalized === "wednesday" || normalized === "wed") return "Wed";
  if (normalized.includes("năm") || normalized.includes("nam") || normalized === "thursday" || normalized === "thu") return "Thu";
  if (normalized.includes("sáu") || normalized.includes("sau") || normalized === "friday" || normalized === "fri") return "Fri";
  if (normalized.includes("bảy") || normalized.includes("bay") || normalized === "saturday" || normalized === "sat") return "Sat";
  if (normalized.includes("chủ") || normalized.includes("chu") || normalized === "sunday" || normalized === "sun") return "Sun";
  return dayName.slice(0, 3) || "—";
}

export function computeTaskOverview(
  analytics?: TaskAnalytics,
  dashboard?: TaskDashboardData
): TaskOverviewSummary {
  const totalTasks = analytics?.totalTasks ?? dashboard?.totalTasksCount ?? 0;
  const todoCount = analytics?.todoCount ?? dashboard?.statusCounts.todo ?? 0;
  const inProgressCount =
    analytics?.inProgressCount ?? dashboard?.statusCounts.inProgress ?? 0;
  const inReviewCount =
    analytics?.inReviewCount ?? dashboard?.statusCounts.inReview ?? 0;
  const completedCount =
    analytics?.completedCount ?? dashboard?.statusCounts.completed ?? 0;
  const overdueCount = dashboard?.statusCounts.overdue ?? 0;
  const completionRate =
    analytics?.completionRate ?? dashboard?.completionRate ?? 0;
  const completionRateDisplay =
    analytics?.completionRateDisplay ?? `${Math.round(completionRate)}%`;

  return {
    totalTasks,
    todoCount,
    inProgressCount,
    inReviewCount,
    completedCount,
    overdueCount,
    completionRate: Math.min(100, Math.max(0, completionRate)),
    completionRateDisplay,
  };
}

export function computeStatusBreakdown(
  taskOverview: TaskOverviewSummary
): StatusBreakdownItem[] {
  const total = Math.max(
    taskOverview.totalTasks,
    taskOverview.todoCount +
      taskOverview.inProgressCount +
      taskOverview.inReviewCount +
      taskOverview.completedCount
  );
  const toPercent = (count: number) =>
    total > 0 ? Math.round((count / total) * 100) : 0;

  return [
    { key: "todo", label: "To Do", count: taskOverview.todoCount, percent: toPercent(taskOverview.todoCount) },
    { key: "inProgress", label: "In Progress", count: taskOverview.inProgressCount, percent: toPercent(taskOverview.inProgressCount) },
    { key: "inReview", label: "In Review", count: taskOverview.inReviewCount, percent: toPercent(taskOverview.inReviewCount) },
    { key: "completed", label: "Done", count: taskOverview.completedCount, percent: toPercent(taskOverview.completedCount) },
  ];
}

export function computePriorityBreakdown(
  dashboard?: TaskDashboardData
): PriorityBreakdownItem[] {
  const counts = dashboard?.priorityCounts ?? { high: 0, medium: 0, low: 0 };
  const urgent = counts.urgent ?? 0;
  const total = urgent + counts.high + counts.medium + counts.low;
  const toPercent = (count: number) =>
    total > 0 ? Math.round((count / total) * 100) : 0;

  const items: PriorityBreakdownItem[] = [];
  if (urgent > 0) {
    items.push({ key: "urgent", label: "Urgent", count: urgent, percent: toPercent(urgent) });
  }
  items.push(
    { key: "high", label: "High", count: counts.high, percent: toPercent(counts.high) },
    { key: "medium", label: "Medium", count: counts.medium, percent: toPercent(counts.medium) },
    { key: "low", label: "Low", count: counts.low, percent: toPercent(counts.low) }
  );
  return items;
}

export function computeWeeklyCompletions(
  dashboard?: TaskDashboardData
): WeeklyCompletionBar[] {
  const points = dashboard?.weeklyCompletions ?? [];
  const maxCount = points.reduce(
    (max, item) => Math.max(max, item.completedCount),
    0
  );

  return points.map((item) => ({
    date: item.date,
    formattedDate: formatVnDateKeyToDisplay(item.date) || item.date,
    dayName: item.dayName,
    shortDay: abbreviateDayName(item.dayName),
    completedCount: item.completedCount,
    heightPercent:
      maxCount > 0 ? Math.round((item.completedCount / maxCount) * 100) : 0,
    isPeak: maxCount > 0 && item.completedCount === maxCount,
  }));
}

export function computeHabitWeeklyCompletions(
  dashboard?: HabitDashboardData
): WeeklyCompletionBar[] {
  const points = dashboard?.weeklyCompletions ?? [];
  const maxCount = points.reduce(
    (max, item) => Math.max(max, item.completedCount),
    0
  );

  return points.map((item) => ({
    date: item.date,
    formattedDate: formatVnDateKeyToDisplay(item.date) || item.date,
    dayName: item.dayName,
    shortDay: abbreviateDayName(item.dayName),
    completedCount: item.completedCount,
    dailyCompletedCount: item.dailyCompletedCount,
    weeklyCompletedCount: item.weeklyCompletedCount,
    heightPercent:
      maxCount > 0 ? Math.round((item.completedCount / maxCount) * 100) : 0,
    isPeak: maxCount > 0 && item.completedCount === maxCount,
  }));
}

export function computeDashboardStats(
  taskOverview: TaskOverviewSummary,
  habitDashboard?: HabitDashboardData,
  expenseDashboard?: ExpenseDashboardData
): DashboardStatItem[] {
  const completedHabits = habitDashboard?.dailyProgress.completed ?? 0;
  const totalHabits = habitDashboard?.dailyProgress.total ?? 0;
  const habitPercent = habitDashboard?.dailyProgress.percentage ?? 0;
  const bestStreak = habitDashboard?.streaks.bestCurrentStreak ?? 0;
  const bestHabitName = habitDashboard?.streaks.habitWithBestStreak;
  const streakUnit = habitDashboard?.streaks.streakUnit ?? "days";
  const streakShort = streakUnit === "weeks" ? "w" : "d";
  const streakUnitLabel =
    streakUnit === "weeks"
      ? bestStreak === 1
        ? "week"
        : "weeks"
      : bestStreak === 1
        ? "day"
        : "days";

  const taskSubtext =
    taskOverview.overdueCount > 0
      ? `${taskOverview.completionRateDisplay} completed • ${taskOverview.overdueCount} overdue`
      : `${taskOverview.completionRateDisplay} completed`;

  const habitSubtext = bestHabitName
    ? `Best: ${bestHabitName} (${bestStreak}${streakShort})`
    : `Top streak: ${bestStreak} ${streakUnitLabel}`;

  const monthlyIncome = expenseDashboard?.summary.totalIncome ?? 0;
  const monthlyExpense = expenseDashboard?.summary.totalExpense ?? 0;
  const allTimeBalance = expenseDashboard?.summary.allTimeBalance ?? 0;
  const formatAmount = (v: number) =>
    new Intl.NumberFormat("vi-VN").format(Math.abs(v));
  const spendRatio =
    monthlyIncome > 0
      ? Math.min(100, Math.round((monthlyExpense / monthlyIncome) * 100))
      : monthlyExpense > 0
        ? 100
        : 0;
  const expenseSubtext =
    monthlyIncome > 0 || monthlyExpense > 0 || allTimeBalance !== 0
      ? `Wallet: ${allTimeBalance < 0 ? "-" : ""}${formatAmount(allTimeBalance)}`
      : "No transactions this month";

  return [
    {
      id: "tasks",
      label: "Tasks Progress",
      value: `${taskOverview.completedCount}/${taskOverview.totalTasks}`,
      subtext: taskSubtext,
      progress: taskOverview.completionRate,
      href: "/tasks",
    },
    {
      id: "habits",
      label: "Daily Habits",
      value: `${completedHabits}/${totalHabits}`,
      subtext: habitSubtext,
      progress: habitPercent,
      href: "/habits",
    },
    {
      id: "notes",
      label: "Knowledge Notes",
      value: "3",
      subtext: "Synced markdown docs",
      progress: 65,
      href: "/notes",
    },
    {
      id: "expenses",
      label: "Monthly Expenses",
      value: `-${formatAmount(monthlyExpense)}`,
      subtext: expenseSubtext,
      progress: spendRatio,
      href: "/expenses",
    },
  ];
}
