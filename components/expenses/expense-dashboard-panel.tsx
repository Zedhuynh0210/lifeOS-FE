"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Scale,
} from "lucide-react";
import ExpenseCategoryDonutChart from "@/components/expenses/expense-category-donut-chart";
import ExpenseComparisonBadge, {
  formatMonthShort,
  SHORT_MONTH_LABELS,
} from "@/components/expenses/expense-comparison-badge";
import ExpenseDailyTrendChart from "@/components/expenses/expense-daily-trend-chart";
import ExpenseRecentTransactions from "@/components/expenses/expense-recent-transactions";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { CalendarExpenseItem } from "@/types/calendar";
import type { CategoryItem } from "@/types/category";
import type {
  CategoryStatisticsResult,
  ExpenseDashboardData,
  ExpenseType,
} from "@/types/expense";

interface ExpenseDashboardPanelProps {
  dashboard?: ExpenseDashboardData;
  dashboardMonth?: number;
  dashboardYear?: number;
  isDashboardLoading: boolean;
  categoryStats?: CategoryStatisticsResult;
  isCategoryStatsLoading: boolean;
  isCategoryStatsFetching: boolean;
  statsType: ExpenseType;
  onStatsTypeChange: (type: ExpenseType) => void;
  categories?: CategoryItem[];
  onViewExpense?: (expense: CalendarExpenseItem) => void;
}

export default function ExpenseDashboardPanel({
  dashboard,
  dashboardMonth,
  dashboardYear,
  isDashboardLoading,
  categoryStats,
  isCategoryStatsLoading,
  isCategoryStatsFetching,
  statsType,
  onStatsTypeChange,
  categories = [],
  onViewExpense,
}: ExpenseDashboardPanelProps) {
  const summary = dashboard?.summary ?? {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    allTimeIncome: 0,
    allTimeExpense: 0,
    allTimeBalance: 0,
  };
  const comparison = dashboard?.comparison;
  const activeMonth = dashboard?.month ?? dashboardMonth;
  const activeYear = dashboard?.year ?? dashboardYear;
  const periodLabel =
    activeMonth && activeYear
      ? `${SHORT_MONTH_LABELS[activeMonth - 1] ?? `M${activeMonth}`} ${activeYear}`
      : "This Month";
  const prevMonthLabel = comparison
    ? formatMonthShort(
        comparison.previousMonth,
        comparison.previousYear,
        activeYear
      )
    : undefined;
  const recentTransactions = dashboard?.recentTransactions ?? [];
  const dailyHistory = dashboard?.dailyHistory ?? [];

  return (
    <div className="flex flex-col gap-5">
      {/* All-time Wallet + Selected Month Income / Expense / Net Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          title={`All-time Income: +${formatCurrencyAmount(summary.allTimeIncome)} | All-time Expense: -${formatCurrencyAmount(summary.allTimeExpense)}`}
          className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50/80 via-white to-white dark:from-indigo-500/12 dark:via-zinc-900/70 dark:to-zinc-900/70 p-4 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              Total Balance (All-time)
            </p>
            <p
              className={`text-xl font-extrabold mt-1 truncate ${
                summary.allTimeBalance >= 0
                  ? "text-zinc-900 dark:text-white"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {summary.allTimeBalance < 0 ? "-" : ""}
              {formatCurrencyAmount(summary.allTimeBalance)}
            </p>
            <p className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 mt-1.5 truncate">
              In +{formatCurrencyAmount(summary.allTimeIncome)} · Out -
              {formatCurrencyAmount(summary.allTimeExpense)}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
            <Landmark className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 truncate">
              Income · {periodLabel}
            </p>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 truncate">
              +{formatCurrencyAmount(summary.totalIncome)}
            </p>
            {comparison?.income && (
              <div className="mt-1.5">
                <ExpenseComparisonBadge
                  trend={comparison.income.trend}
                  difference={comparison.income.difference}
                  percentageChange={comparison.income.percentageChange}
                  positiveWhenUp={true}
                  vsLabel={prevMonthLabel}
                />
              </div>
            )}
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-red-200/80 dark:border-red-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 truncate">
              Expense · {periodLabel}
            </p>
            <p className="text-xl font-extrabold text-red-600 dark:text-red-400 mt-1 truncate">
              -{formatCurrencyAmount(summary.totalExpense)}
            </p>
            {comparison?.expense && (
              <div className="mt-1.5">
                <ExpenseComparisonBadge
                  trend={comparison.expense.trend}
                  difference={comparison.expense.difference}
                  percentageChange={comparison.expense.percentageChange}
                  positiveWhenUp={false}
                  vsLabel={prevMonthLabel}
                />
              </div>
            )}
          </div>
          <div className="p-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 shrink-0">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 truncate">
              Net · {periodLabel}
            </p>
            <p
              className={`text-xl font-extrabold mt-1 truncate ${
                summary.balance > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : summary.balance < 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-900 dark:text-white"
              }`}
            >
              {summary.balance > 0 ? "+" : summary.balance < 0 ? "-" : ""}
              {formatCurrencyAmount(summary.balance)}
            </p>
            {comparison?.balance && (
              <div className="mt-1.5">
                <ExpenseComparisonBadge
                  trend={comparison.balance.trend}
                  difference={comparison.balance.difference}
                  percentageChange={comparison.balance.percentageChange}
                  positiveWhenUp={true}
                  vsLabel={prevMonthLabel}
                />
              </div>
            )}
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
            <Scale className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Category Donut Chart + 7-Day Cashflow Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <ExpenseCategoryDonutChart
            stats={categoryStats}
            month={activeMonth}
            year={activeYear}
            isLoading={isCategoryStatsLoading}
            isFetching={isCategoryStatsFetching}
            statsType={statsType}
            onStatsTypeChange={onStatsTypeChange}
          />
        </div>
        <div className="lg:col-span-5">
          <ExpenseDailyTrendChart
            dailyHistory={dailyHistory}
            isLoading={isDashboardLoading}
          />
        </div>
      </div>

      <ExpenseRecentTransactions
        transactions={recentTransactions}
        categories={categories}
        isLoading={isDashboardLoading}
        onViewExpense={onViewExpense}
      />
    </div>
  );
}
