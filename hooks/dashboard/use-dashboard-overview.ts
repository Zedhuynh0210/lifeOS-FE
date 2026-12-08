"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import {
  formatVnDateKeyToDisplay,
  formatVnDateTime,
  formatVnDeadlineBadge,
} from "@/lib/date";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import {
  useTaskAnalyticsQuery,
  useTaskDashboardQuery,
  useUpdateTaskStatusMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import {
  useHabitsQuery,
  useToggleHabitMutation,
} from "@/hooks/queries/use-habits-queries";
import type {
  DashboardRecentTask,
  DashboardUpcomingTask,
  TaskPriority,
  TaskStatus,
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

export type StatusBreakdownKey = "todo" | "inProgress" | "inReview" | "completed";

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
  heightPercent: number;
  isPeak: boolean;
}

export interface UpcomingTaskItem extends DashboardUpcomingTask {
  deadlineBadge: ReturnType<typeof formatVnDeadlineBadge>;
}

export interface RecentTaskItem extends DashboardRecentTask {
  updatedLabel: string | null;
}

function abbreviateDayName(dayName: string): string {
  const normalized = dayName.trim().toLowerCase();
  if (normalized.includes("hai") || normalized === "monday" || normalized === "mon") {
    return "Mon";
  }
  if (normalized.includes("ba") || normalized === "tuesday" || normalized === "tue") {
    return "Tue";
  }
  if (normalized.includes("tư") || normalized.includes("tu") || normalized === "wednesday" || normalized === "wed") {
    return "Wed";
  }
  if (normalized.includes("năm") || normalized.includes("nam") || normalized === "thursday" || normalized === "thu") {
    return "Thu";
  }
  if (normalized.includes("sáu") || normalized.includes("sau") || normalized === "friday" || normalized === "fri") {
    return "Fri";
  }
  if (normalized.includes("bảy") || normalized.includes("bay") || normalized === "saturday" || normalized === "sat") {
    return "Sat";
  }
  if (normalized.includes("chủ") || normalized.includes("chu") || normalized === "sunday" || normalized === "sun") {
    return "Sun";
  }
  return dayName.slice(0, 3) || "—";
}

export function useDashboardOverview() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  const { data: profile } = useProfileQuery();
  const analyticsQuery = useTaskAnalyticsQuery();
  const dashboardQuery = useTaskDashboardQuery();
  const updateTaskStatusMutation = useUpdateTaskStatusMutation();
  const { data: habits = [] } = useHabitsQuery();
  const toggleHabitMutation = useToggleHabitMutation();
  const { overdue: overdueTasks, approaching: approachingTasks } =
    useDeadlinesStore();

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [isMounted, hasToken, router]);

  const analytics = analyticsQuery.data;
  const dashboard = dashboardQuery.data;

  const taskOverview = useMemo(() => {
    const totalTasks =
      analytics?.totalTasks ?? dashboard?.totalTasksCount ?? 0;
    const todoCount =
      analytics?.todoCount ?? dashboard?.statusCounts.todo ?? 0;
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
  }, [analytics, dashboard]);

  const statusBreakdown = useMemo<StatusBreakdownItem[]>(() => {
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
      {
        key: "todo",
        label: "To Do",
        count: taskOverview.todoCount,
        percent: toPercent(taskOverview.todoCount),
      },
      {
        key: "inProgress",
        label: "In Progress",
        count: taskOverview.inProgressCount,
        percent: toPercent(taskOverview.inProgressCount),
      },
      {
        key: "inReview",
        label: "In Review",
        count: taskOverview.inReviewCount,
        percent: toPercent(taskOverview.inReviewCount),
      },
      {
        key: "completed",
        label: "Done",
        count: taskOverview.completedCount,
        percent: toPercent(taskOverview.completedCount),
      },
    ];
  }, [taskOverview]);

  const priorityBreakdown = useMemo<PriorityBreakdownItem[]>(() => {
    const counts = dashboard?.priorityCounts ?? { high: 0, medium: 0, low: 0 };
    const urgent = counts.urgent ?? 0;
    const total = urgent + counts.high + counts.medium + counts.low;
    const toPercent = (count: number) =>
      total > 0 ? Math.round((count / total) * 100) : 0;

    const items: PriorityBreakdownItem[] = [];
    if (urgent > 0) {
      items.push({
        key: "urgent",
        label: "Urgent",
        count: urgent,
        percent: toPercent(urgent),
      });
    }
    items.push(
      {
        key: "high",
        label: "High",
        count: counts.high,
        percent: toPercent(counts.high),
      },
      {
        key: "medium",
        label: "Medium",
        count: counts.medium,
        percent: toPercent(counts.medium),
      },
      {
        key: "low",
        label: "Low",
        count: counts.low,
        percent: toPercent(counts.low),
      }
    );
    return items;
  }, [dashboard]);

  const weeklyCompletions = useMemo<WeeklyCompletionBar[]>(() => {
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
  }, [dashboard]);

  const weeklyCompletedTotal = useMemo(
    () =>
      weeklyCompletions.reduce((sum, point) => sum + point.completedCount, 0),
    [weeklyCompletions]
  );

  const upcomingTasks = useMemo<UpcomingTaskItem[]>(
    () =>
      (dashboard?.upcomingTasks ?? []).map((task) => ({
        ...task,
        deadlineBadge: formatVnDeadlineBadge(task.deadline ?? undefined),
      })),
    [dashboard]
  );

  const recentTasks = useMemo<RecentTaskItem[]>(
    () =>
      (dashboard?.recentTasks ?? []).map((task) => ({
        ...task,
        updatedLabel: formatVnDateTime(task.updatedAt),
      })),
    [dashboard]
  );

  const stats = useMemo<DashboardStatItem[]>(() => {
    const completedHabits = habits.filter((h) => h.done).length;
    const totalHabits = habits.length;
    const habitPercent = totalHabits
      ? Math.round((completedHabits / totalHabits) * 100)
      : 0;
    const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

    const taskSubtext =
      taskOverview.overdueCount > 0
        ? `${taskOverview.completionRateDisplay} completed • ${taskOverview.overdueCount} overdue`
        : `${taskOverview.completionRateDisplay} completed`;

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
        subtext: `Top streak: ${bestStreak} days`,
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
        value: "$107.50",
        subtext: "Within personal budget",
        progress: 38,
        href: "/expenses",
      },
    ];
  }, [taskOverview, habits]);

  const handleQuickToggleTaskStatus = async (task: UpcomingTaskItem) => {
    if (togglingTaskId) return;
    const nextStatus: TaskStatus = task.status === "DONE" ? "TODO" : "DONE";
    setTogglingTaskId(task.id);
    try {
      await updateTaskStatusMutation.mutateAsync({
        id: task.id,
        status: nextStatus,
      });
      toast.success(
        nextStatus === "DONE"
          ? "Task marked as completed"
          : "Task moved back to To Do"
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update task status"));
    } finally {
      setTogglingTaskId(null);
    }
  };

  const handleToggleHabit = (habitId: number) => {
    toggleHabitMutation.mutate(habitId);
  };

  const handleRefreshTaskOverview = () => {
    analyticsQuery.refetch();
    dashboardQuery.refetch();
  };

  const isTaskOverviewLoading =
    (analyticsQuery.isLoading && analyticsQuery.fetchStatus !== "idle") ||
    (dashboardQuery.isLoading && dashboardQuery.fetchStatus !== "idle");

  const isTaskOverviewFetching =
    analyticsQuery.isFetching || dashboardQuery.isFetching;

  const isTaskOverviewError =
    analyticsQuery.isError && dashboardQuery.isError;

  return {
    isCheckingAuth,
    userName: profile?.name,
    stats,
    taskOverview,
    statusBreakdown,
    priorityBreakdown,
    weeklyCompletions,
    weeklyCompletedTotal,
    upcomingTasks,
    recentTasks,
    togglingTaskId,
    isTaskOverviewLoading,
    isTaskOverviewFetching,
    isTaskOverviewError,
    habits,
    overdueTasks,
    approachingTasks,
    handleQuickToggleTaskStatus,
    handleToggleHabit,
    handleRefreshTaskOverview,
  };
}

export type UseDashboardOverviewReturn = ReturnType<typeof useDashboardOverview>;
