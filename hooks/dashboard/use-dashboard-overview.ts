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
import {
  useHabitsQuery,
  useToggleHabitMutation,
} from "@/hooks/queries/use-habits-queries";
import {
  computeDashboardStats,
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

  const stats = useMemo(
    () => computeDashboardStats(taskOverview, habits),
    [taskOverview, habits]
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
    habits,
    overdueTasks,
    approachingTasks,
    handleQuickToggleTaskStatus,
    handleToggleHabit: (habitId: number) => toggleHabitMutation.mutate(habitId),
    handleRefreshTaskOverview: () => {
      analyticsQuery.refetch();
      dashboardQuery.refetch();
    },
  };
}

export type UseDashboardOverviewReturn = ReturnType<typeof useDashboardOverview>;
