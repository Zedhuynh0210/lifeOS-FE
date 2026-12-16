"use client";

import { ArrowDownLeft, ArrowUpRight, Scale } from "lucide-react";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { ExpenseScopeMode } from "@/types/expense";

interface ExpenseSummaryCardsProps {
  scopeMode: ExpenseScopeMode;
  summary: {
    expensesCount: number;
    totalIncome: number;
    totalExpense: number;
    balance: number;
  };
}

export default function ExpenseSummaryCards({
  scopeMode,
  summary,
}: ExpenseSummaryCardsProps) {
  const incomeLabel =
    scopeMode === "day"
      ? "Daily Income"
      : scopeMode === "range"
        ? "Range Income"
        : "Page Income";
  const expenseLabel =
    scopeMode === "day"
      ? "Daily Expense"
      : scopeMode === "range"
        ? "Range Expense"
        : "Page Expense";
  const balanceLabel =
    scopeMode === "day"
      ? "Daily Balance"
      : scopeMode === "range"
        ? "Range Balance"
        : "Net Balance";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {incomeLabel}
          </p>
          <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            +{formatCurrencyAmount(summary.totalIncome)}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <ArrowDownLeft className="h-5 w-5" />
        </div>
      </div>

      <div className="rounded-2xl border border-red-200/80 dark:border-red-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {expenseLabel}
          </p>
          <p className="text-xl font-extrabold text-red-600 dark:text-red-400 mt-1">
            -{formatCurrencyAmount(summary.totalExpense)}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
          <ArrowUpRight className="h-5 w-5" />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {balanceLabel}
          </p>
          <p
            className={`text-xl font-extrabold mt-1 ${
              summary.balance >= 0
                ? "text-zinc-900 dark:text-white"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {summary.balance < 0 ? "-" : ""}
            {formatCurrencyAmount(summary.balance)}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <Scale className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
