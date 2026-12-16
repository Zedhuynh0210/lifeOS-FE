"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Wallet,
} from "lucide-react";
import ExpenseDashboardPanel from "@/components/expenses/expense-dashboard-panel";
import type { CategoryItem } from "@/types/category";
import type {
  CategoryStatisticsResult,
  ExpenseDashboardData,
  ExpenseType,
} from "@/types/expense";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface ExpenseDashboardSectionProps {
  dashboard?: ExpenseDashboardData;
  dashboardMonth: number;
  dashboardYear: number;
  isCurrentMonth: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onCurrentMonth: () => void;
  isDashboardLoading: boolean;
  isDashboardFetching: boolean;
  categoryStats?: CategoryStatisticsResult;
  isCategoryStatsLoading: boolean;
  isCategoryStatsFetching: boolean;
  statsType: ExpenseType;
  onStatsTypeChange: (type: ExpenseType) => void;
  categories: CategoryItem[];
  onRefresh: () => void;
}

export default function ExpenseDashboardSection({
  dashboard,
  dashboardMonth,
  dashboardYear,
  isCurrentMonth,
  onPrevMonth,
  onNextMonth,
  onCurrentMonth,
  isDashboardLoading,
  isDashboardFetching,
  categoryStats,
  isCategoryStatsLoading,
  isCategoryStatsFetching,
  statsType,
  onStatsTypeChange,
  categories,
  onRefresh,
}: ExpenseDashboardSectionProps) {
  const isFetching = isDashboardFetching || isCategoryStatsFetching;
  const monthLabel = `${MONTH_NAMES[dashboardMonth - 1] ?? `M${dashboardMonth}`} ${dashboardYear}`;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Financial Overview
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              All-time wallet balance, monthly cashflow, and category breakdown.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Month / Year Switcher */}
          <div className="inline-flex items-center h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-1 gap-0.5">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              className="h-7 w-7 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-xs font-bold text-zinc-800 dark:text-zinc-100 min-w-[76px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className="h-7 w-7 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={onCurrentMonth}
              className="h-9 px-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 text-xs font-semibold transition-colors cursor-pointer"
            >
              This Month
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="Refresh expense overview"
            title="Refresh"
            className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
          <Link
            href="/expenses"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <span>Open Expenses</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <ExpenseDashboardPanel
        dashboard={dashboard}
        dashboardMonth={dashboardMonth}
        dashboardYear={dashboardYear}
        isDashboardLoading={isDashboardLoading}
        categoryStats={categoryStats}
        isCategoryStatsLoading={isCategoryStatsLoading}
        isCategoryStatsFetching={isCategoryStatsFetching}
        statsType={statsType}
        onStatsTypeChange={onStatsTypeChange}
        categories={categories}
      />
    </section>
  );
}
