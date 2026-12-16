"use client";

import { useMemo, useState } from "react";
import { PieChart } from "lucide-react";
import ExpenseCategoryLegend from "@/components/expenses/expense-category-legend";
import {
  formatMonthShort,
  formatPercentLabel,
  getComparisonToneClasses,
} from "@/components/expenses/expense-comparison-badge";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { CategoryStatisticsResult, ExpenseType } from "@/types/expense";

interface ExpenseCategoryDonutChartProps {
  stats?: CategoryStatisticsResult;
  month?: number;
  year?: number;
  isLoading: boolean;
  isFetching: boolean;
  statsType: ExpenseType;
  onStatsTypeChange: (type: ExpenseType) => void;
}

const RADIUS = 62;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ExpenseCategoryDonutChart({
  stats,
  month,
  year,
  isLoading,
  isFetching,
  statsType,
  onStatsTypeChange,
}: ExpenseCategoryDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const items = useMemo(() => stats?.items ?? [], [stats]);
  const total = stats?.total ?? 0;
  const comparison = stats?.comparison;
  const isIncome = statsType === "INCOME";

  const currentMonthLabel = formatMonthShort(stats?.month ?? month);
  const prevMonthLabel = formatMonthShort(
    comparison?.previousMonth ?? (month ? (month <= 1 ? 12 : month - 1) : undefined),
    comparison?.previousYear,
    stats?.year ?? year
  );

  const slices = useMemo(() => {
    const rawSum = items.reduce(
      (sum, item) => sum + Math.max(0, item.percentage),
      0
    );
    return items.reduce<
      Array<{
        item: (typeof items)[number];
        dashLength: number;
        dashOffset: number;
      }>
    >((acc, item) => {
      const priorLength = acc.reduce((sum, s) => sum + s.dashLength, 0);
      const ratio = rawSum > 0 ? Math.max(0, item.percentage) / rawSum : 0;
      const dashLength = ratio * CIRCUMFERENCE;
      acc.push({
        item,
        dashLength,
        dashOffset: -priorLength,
      });
      return acc;
    }, []);
  }, [items]);

  const activeItem = hoveredId
    ? items.find((i) => i.categoryId === hoveredId) ?? null
    : null;

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-5 flex flex-col gap-4">
      {/* Header + EXPENSE / INCOME Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
              Category Breakdown
            </h3>
            {isFetching && !isLoading && (
              <span className="text-[10px] font-semibold text-indigo-500">
                Updating...
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {currentMonthLabel} {stats?.year ?? year ?? ""} distribution & month-over-month change.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onStatsTypeChange("EXPENSE")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statsType === "EXPENSE"
                ? "bg-red-600 text-white shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            Expenses
          </button>
          <button
            type="button"
            onClick={() => onStatsTypeChange("INCOME")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statsType === "INCOME"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            Income
          </button>
        </div>
      </div>

      {/* Month-over-Month Total Comparison Summary */}
      {comparison && !isLoading && (
        <div className="rounded-xl px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-zinc-700 dark:text-zinc-200">
              {currentMonthLabel} {isIncome ? "income" : "spending"}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${getComparisonToneClasses(
                comparison.trend,
                isIncome
              )}`}
            >
              {comparison.trend === "UP"
                ? "▲"
                : comparison.trend === "DOWN"
                  ? "▼"
                  : ""}
              <span>
                {comparison.trend === "SAME"
                  ? "No change"
                  : `${comparison.difference > 0 ? "+" : "-"}${formatCurrencyAmount(comparison.difference)} (${formatPercentLabel(comparison.percentageChange, comparison.trend)})`}
              </span>
            </span>
            <span className="text-zinc-500 dark:text-zinc-400">
              vs {prevMonthLabel}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-zinc-400">
            {prevMonthLabel}: {formatCurrencyAmount(comparison.previousTotal)}
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-5 items-center animate-pulse py-2">
          <div className="h-40 w-40 mx-auto rounded-full border-[18px] border-zinc-200 dark:border-zinc-800" />
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
              />
            ))}
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="py-10 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-400">
          No {isIncome ? "income" : "expense"} transactions in {currentMonthLabel}{" "}
          {stats?.year ?? year ?? ""}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-5 items-center">
          {/* SVG Donut Chart */}
          <div className="relative h-44 w-44 mx-auto flex items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${isIncome ? "Income" : "Expense"} category breakdown chart`}
            >
              <circle
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                strokeWidth="22"
                className="stroke-zinc-100 dark:stroke-zinc-800/80"
              />
              {slices.map(({ item, dashLength, dashOffset }) => {
                const isActive = hoveredId === item.categoryId;
                const isDimmed = hoveredId !== null && !isActive;
                return (
                  <circle
                    key={item.categoryId}
                    cx="80"
                    cy="80"
                    r={RADIUS}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={isActive ? 25 : 22}
                    strokeDasharray={`${dashLength} ${CIRCUMFERENCE}`}
                    strokeDashoffset={dashOffset}
                    onMouseEnter={() => setHoveredId(item.categoryId)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="transition-all duration-200 cursor-pointer"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 pointer-events-none">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 truncate max-w-[100px]">
                {activeItem
                  ? activeItem.categoryName
                  : isIncome
                    ? "Total Income"
                    : "Total Expense"}
              </span>
              <span
                className={`text-sm font-extrabold mt-0.5 truncate max-w-[110px] ${
                  isIncome
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-zinc-900 dark:text-white"
                }`}
              >
                {formatCurrencyAmount(
                  activeItem ? activeItem.totalAmount : total
                )}
              </span>
              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                {activeItem
                  ? `${activeItem.percentage.toFixed(1)}%`
                  : `${items.length} ${items.length === 1 ? "cat" : "cats"}`}
              </span>
            </div>
          </div>

          <ExpenseCategoryLegend
            items={items}
            hoveredId={hoveredId}
            onHoverChange={setHoveredId}
            isIncome={isIncome}
          />
        </div>
      )}
    </div>
  );
}
