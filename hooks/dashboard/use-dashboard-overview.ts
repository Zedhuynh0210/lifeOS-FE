"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import { useTasksQuery, useToggleTaskMutation } from "@/hooks/queries/use-tasks-queries";
import { useHabitsQuery, useToggleHabitMutation } from "@/hooks/queries/use-habits-queries";

export type DashboardStatId = "tasks" | "habits" | "notes" | "expenses";

export interface DashboardStatItem {
  id: DashboardStatId;
  label: string;
  value: string;
  subtext: string;
  progress: number;
  href: string;
}

export function useDashboardOverview() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { data: profile } = useProfileQuery();
  const { data: tasks = [] } = useTasksQuery();
  const toggleTaskMutation = useToggleTaskMutation();
  const { data: habits = [] } = useHabitsQuery();
  const toggleHabitMutation = useToggleHabitMutation();
  const { overdue: overdueTasks, approaching: approachingTasks } =
    useDeadlinesStore();

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [isMounted, hasToken, router]);

  const stats = useMemo<DashboardStatItem[]>(() => {
    const completedTasks = tasks.filter((t) => t.done).length;
    const totalTasks = tasks.length;
    const taskPercent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const completedHabits = habits.filter((h) => h.done).length;
    const totalHabits = habits.length;
    const habitPercent = totalHabits ? Math.round((completedHabits / totalHabits) * 100) : 0;
    const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

    return [
      {
        id: "tasks",
        label: "Tasks Progress",
        value: `${completedTasks}/${totalTasks}`,
        subtext: `${taskPercent}% completed today`,
        progress: taskPercent,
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
  }, [tasks, habits]);

  const handleToggleTask = (taskId: number) => {
    toggleTaskMutation.mutate(taskId);
  };

  const handleToggleHabit = (habitId: number) => {
    toggleHabitMutation.mutate(habitId);
  };

  return {
    isCheckingAuth,
    userName: profile?.name,
    stats,
    tasks,
    habits,
    overdueTasks,
    approachingTasks,
    handleToggleTask,
    handleToggleHabit,
  };
}

export type UseDashboardOverviewReturn = ReturnType<typeof useDashboardOverview>;
