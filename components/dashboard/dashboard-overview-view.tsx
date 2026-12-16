"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ListTodo,
  Flame,
  Loader2,
  CalendarDays,
} from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import DashboardStatsGrid from "@/components/dashboard/dashboard-stats-grid";
import DeadlineAlertBanner from "@/components/dashboard/deadline-alert-banner";
import TaskAnalyticsSection from "@/components/dashboard/task-analytics-section";
import TaskActivityWidgets from "@/components/dashboard/task-activity-widgets";
import HabitDashboardSection from "@/components/dashboard/habit-dashboard-section";
import ExpenseDashboardSection from "@/components/dashboard/expense-dashboard-section";
import type { UseDashboardOverviewReturn } from "@/hooks/dashboard/use-dashboard-overview";

function DashboardHeader({ userName }: { userName?: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-6 shadow-xs">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1.5">
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Personal Overview</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Welcome back{userName ? `, ${userName}` : ""}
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
  );
}

export type DashboardOverviewViewProps = UseDashboardOverviewReturn;

export default function DashboardOverviewView({
  isCheckingAuth,
  userName,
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
  habitDashboard,
  habitWeeklyCompletions,
  isHabitDashboardLoading,
  isHabitDashboardFetching,
  expenseDashboard,
  dashboardMonth,
  dashboardYear,
  isCurrentMonth,
  goPrevMonth,
  goNextMonth,
  goCurrentMonth,
  isExpenseDashboardLoading,
  isExpenseDashboardFetching,
  categoryStats,
  isCategoryStatsLoading,
  isCategoryStatsFetching,
  statsType,
  setStatsType,
  expenseCategories,
  handleRefreshAnalytics,
  overdueTasks,
  approachingTasks,
  handleQuickToggleTaskStatus,
  handleRefreshHabitDashboard,
  handleRefreshTaskOverview,
}: DashboardOverviewViewProps) {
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
              <DashboardHeader userName={userName} />
              <DeadlineAlertBanner
                overdueTasks={overdueTasks}
                approachingTasks={approachingTasks}
              />
              <DashboardStatsGrid stats={stats} />
              <TaskAnalyticsSection
                taskOverview={taskOverview}
                statusBreakdown={statusBreakdown}
                priorityBreakdown={priorityBreakdown}
                weeklyCompletions={weeklyCompletions}
                weeklyCompletedTotal={weeklyCompletedTotal}
                isLoading={isTaskOverviewLoading}
                isFetching={isTaskOverviewFetching}
                isError={isTaskOverviewError}
                onRefresh={handleRefreshTaskOverview}
              />
              <TaskActivityWidgets
                upcomingTasks={upcomingTasks}
                recentTasks={recentTasks}
                togglingTaskId={togglingTaskId}
                isLoading={isTaskOverviewLoading}
                onQuickToggleTask={handleQuickToggleTaskStatus}
              />
              <HabitDashboardSection
                dashboard={habitDashboard}
                weeklyCompletions={habitWeeklyCompletions}
                isLoading={isHabitDashboardLoading}
                isFetching={isHabitDashboardFetching}
                onRefresh={handleRefreshHabitDashboard}
              />
              <ExpenseDashboardSection
                dashboard={expenseDashboard}
                dashboardMonth={dashboardMonth}
                dashboardYear={dashboardYear}
                isCurrentMonth={isCurrentMonth}
                onPrevMonth={goPrevMonth}
                onNextMonth={goNextMonth}
                onCurrentMonth={goCurrentMonth}
                isDashboardLoading={isExpenseDashboardLoading}
                isDashboardFetching={isExpenseDashboardFetching}
                categoryStats={categoryStats}
                isCategoryStatsLoading={isCategoryStatsLoading}
                isCategoryStatsFetching={isCategoryStatsFetching}
                statsType={statsType}
                onStatsTypeChange={setStatsType}
                categories={expenseCategories}
                onRefresh={handleRefreshAnalytics}
              />
            </motion.div>
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
