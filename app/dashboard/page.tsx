"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ListTodo,
  FileText,
  Flame,
  Wallet,
  CheckCircle2,
  Circle,
  ArrowUpRight,
  Loader2,
  CalendarDays,
} from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import { useTasksQuery, useToggleTaskMutation } from "@/hooks/queries/use-tasks-queries";
import { useHabitsQuery, useToggleHabitMutation } from "@/hooks/queries/use-habits-queries";

export default function DashboardOverviewPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { data: profile } = useProfileQuery();
  const { data: tasks = [] } = useTasksQuery();
  const toggleTaskMutation = useToggleTaskMutation();
  const { data: habits = [] } = useHabitsQuery();
  const toggleHabitMutation = useToggleHabitMutation();

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [isMounted, hasToken, router]);

  const completedTasks = tasks.filter((t) => t.done).length;
  const totalTasks = tasks.length;
  const taskPercent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const completedHabits = habits.filter((h) => h.done).length;
  const totalHabits = habits.length;
  const habitPercent = totalHabits ? Math.round((completedHabits / totalHabits) * 100) : 0;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

  const stats = [
    {
      label: "Tasks Progress",
      value: `${completedTasks}/${totalTasks}`,
      subtext: `${taskPercent}% completed today`,
      progress: taskPercent,
      href: "/tasks",
      icon: ListTodo,
      accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
      bar: "bg-indigo-600",
    },
    {
      label: "Daily Habits",
      value: `${completedHabits}/${totalHabits}`,
      subtext: `Top streak: ${bestStreak} days`,
      progress: habitPercent,
      href: "/habits",
      icon: Flame,
      accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
      bar: "bg-amber-500",
    },
    {
      label: "Knowledge Notes",
      value: "3",
      subtext: "Synced markdown docs",
      progress: 65,
      href: "/notes",
      icon: FileText,
      accent: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
      bar: "bg-sky-500",
    },
    {
      label: "Monthly Expenses",
      value: "$107.50",
      subtext: "Within personal budget",
      progress: 38,
      href: "/expenses",
      icon: Wallet,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      bar: "bg-emerald-500",
    },
  ];

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-7xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading your overview...</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6"
            >
              {/* Header Section */}
              <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-6 shadow-xs">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1.5">
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      <span>Personal Overview</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                      Welcome back{profile?.name ? `, ${profile.name}` : ""}
                    </h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-zinc-400" />
                      <span>Track your tasks, habits, notes, and expenses in one calm workspace.</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href="/tasks"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 transition-all"
                    >
                      <ListTodo className="h-3.5 w-3.5" />
                      <span>Open Tasks</span>
                    </Link>
                    <Link
                      href="/habits"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-all"
                    >
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      <span>Check-in Habits</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* KPI Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Link
                      key={stat.label}
                      href={stat.href}
                      className="group rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                            {stat.label}
                          </p>
                          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1.5">
                            {stat.value}
                          </p>
                        </div>
                        <div className={`p-2.5 rounded-xl border ${stat.accent}`}>
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${stat.bar}`}
                            style={{ width: `${stat.progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                          <span>{stat.subtext}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-indigo-600 dark:text-indigo-400" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Interactive Focus Widgets */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Tasks */}
                <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                        <ListTodo className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                          Today&apos;s Tasks
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          Click to quickly mark complete
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/tasks"
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                    >
                      View all
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <ul className="flex flex-col gap-2">
                    {tasks.map((task) => (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => toggleTaskMutation.mutate(task.id)}
                          className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {task.done ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="h-4.5 w-4.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                            )}
                            <span
                              className={`text-sm font-medium truncate ${
                                task.done
                                  ? "line-through text-zinc-400 dark:text-zinc-500"
                                  : "text-zinc-800 dark:text-zinc-200"
                              }`}
                            >
                              {task.text}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                              task.priority === "High"
                                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                                : task.priority === "Medium"
                                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                            }`}
                          >
                            {task.priority}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Daily Habits */}
                <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                        <Flame className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                          Daily Habits
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          Stay consistent to build your streak
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/habits"
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                    >
                      View all
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <ul className="flex flex-col gap-2">
                    {habits.map((habit) => (
                      <li key={habit.id}>
                        <button
                          type="button"
                          onClick={() => toggleHabitMutation.mutate(habit.id)}
                          className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {habit.done ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="h-4.5 w-4.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                            )}
                            <span
                              className={`text-sm font-medium truncate ${
                                habit.done
                                  ? "text-zinc-500 dark:text-zinc-400"
                                  : "text-zinc-800 dark:text-zinc-200"
                              }`}
                            >
                              {habit.name}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                            <Flame className="h-3 w-3" />
                            {habit.streak}d
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </motion.div>
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
