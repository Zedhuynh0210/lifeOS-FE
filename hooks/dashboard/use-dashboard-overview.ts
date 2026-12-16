"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { formatVnDateTime, formatVnDeadlineBadge } from "@/lib/date";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import {
  useTaskAnalyticsQuery,
  useTaskDashboardQuery,
  useUpdateTaskStatusMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import { useHabitDashboardQuery } from "@/hooks/queries/use-habit-logs-query";
import { useCategoriesQuery } from "@/hooks/queries/use-categories-query";
import { useExpenseAnalytics } from "@/hooks/expenses/use-expense-analytics";
import {
  computeDashboardStats,
  computeHabitWeeklyCompletions,
  computePriorityBreakdown,
  computeStatusBreakdown,
  computeTaskOverview,
  computeWeeklyCompletions,
  type RecentTaskItem,
  type UpcomingTaskItem,
} from "@/hooks/dashboard/dashboard-metrics";
import type { TaskStatus } from "@/types/task";

export type {
  DashboardStatId,
  DashboardStatItem,
  PriorityBreakdownItem,
  RecentTaskItem,
  StatusBreakdownItem,
  StatusBreakdownKey,
  UpcomingTaskItem,
  WeeklyCompletionBar,
} from "@/hooks/dashboard/dashboard-metrics";

export function useDashboardOverview() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  const { data: profile } = useProfileQuery();
  const analyticsQuery = useTaskAnalyticsQuery();
  const dashboardQuery = useTaskDashboardQuery();
  const habitDashboardQuery = useHabitDashboardQuery(hasToken);
  const categoriesQuery = useCategoriesQuery(undefined, hasToken);
  const expenseAnalytics = useExpenseAnalytics(hasToken);
  const updateTaskStatusMutation = useUpdateTaskStatusMutation();
  const { overdue: overdueTasks, approaching: approachingTasks } =
    useDeadlinesStore();

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [isMounted, hasToken, router]);

  const analytics = analyticsQuery.data;
  const dashboard = dashboardQuery.data;

  const taskOverview = useMemo(
    () => computeTaskOverview(analytics, dashboard),
    [analytics, dashboard]
  );

  const statusBreakdown = useMemo(
    () => computeStatusBreakdown(taskOverview),
    [taskOverview]
  );

  const priorityBreakdown = useMemo(
    () => computePriorityBreakdown(dashboard),
    [dashboard]
  );

  const weeklyCompletions = useMemo(
    () => computeWeeklyCompletions(dashboard),
    [dashboard]
  );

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

  const habitDashboard = habitDashboardQuery.data;

  const habitWeeklyCompletions = useMemo(
    () => computeHabitWeeklyCompletions(habitDashboard),
    [habitDashboard]
  );

  const stats = useMemo(
    () =>
      computeDashboardStats(
        taskOverview,
        habitDashboard,
        expenseAnalytics.expenseDashboard
      ),
    [taskOverview, habitDashboard, expenseAnalytics.expenseDashboard]
  );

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
    isTaskOverviewLoading:
      (analyticsQuery.isLoading && analyticsQuery.fetchStatus !== "idle") ||
      (dashboardQuery.isLoading && dashboardQuery.fetchStatus !== "idle"),
    isTaskOverviewFetching:
      analyticsQuery.isFetching || dashboardQuery.isFetching,
    isTaskOverviewError: analyticsQuery.isError && dashboardQuery.isError,
    habitDashboard,
    habitWeeklyCompletions,
    isHabitDashboardLoading:
      habitDashboardQuery.isLoading &&
      habitDashboardQuery.fetchStatus !== "idle",
    isHabitDashboardFetching: habitDashboardQuery.isFetching,
    expenseCategories: categoriesQuery.data ?? [],
    ...expenseAnalytics,
    overdueTasks,
    approachingTasks,
    handleQuickToggleTaskStatus,
    handleRefreshHabitDashboard: () => {
      habitDashboardQuery.refetch();
    },
    handleRefreshTaskOverview: () => {
      analyticsQuery.refetch();
      dashboardQuery.refetch();
    },
  };
}

export type UseDashboardOverviewReturn = ReturnType<typeof useDashboardOverview>;
