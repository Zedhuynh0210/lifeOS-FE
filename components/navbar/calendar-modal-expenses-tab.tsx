"use client";

import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import type {
  CalendarExpenseCategory,
  CalendarExpenseItem,
} from "@/types/calendar";

export function formatCurrencyAmount(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.abs(value));
}

interface CalendarModalExpensesTabProps {
  expenses: CalendarExpenseItem[];
  categories: CalendarExpenseCategory[];
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export default function CalendarModalExpensesTab({
  expenses,
  categories,
  totalIncome,
  totalExpense,
  balance,
}: CalendarModalExpensesTabProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="flex flex-col gap-2">
      {/* Compact Income / Expense / Balance Strip */}
      <div className="grid grid-cols-3 gap-1.5">
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5">
          <span className="text-[9px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
            Income
          </span>
          <p className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 truncate">
            +{formatCurrencyAmount(totalIncome)}
          </p>
        </div>
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-2.5 py-1.5">
          <span className="text-[9px] font-bold uppercase text-red-600 dark:text-red-400">
            Expense
          </span>
          <p className="text-[11px] font-extrabold text-red-700 dark:text-red-300 truncate">
            -{formatCurrencyAmount(totalExpense)}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 px-2.5 py-1.5">
          <span className="text-[9px] font-bold uppercase text-zinc-500 dark:text-zinc-400">
            Balance
          </span>
          <p
            className={`text-[11px] font-extrabold truncate ${
              balance >= 0
                ? "text-zinc-900 dark:text-white"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {balance < 0 ? "-" : ""}
            {formatCurrencyAmount(balance)}
          </p>
        </div>
      </div>

      {expenses.length === 0 ? (
        <p className="py-5 text-center text-xs text-zinc-400 dark:text-zinc-500">
          No transactions for this day.
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {expenses.map((item) => {
            const isIncome = item.type === "INCOME";
            const category =
              item.category ??
              (item.categoryId ? categoryMap.get(item.categoryId) : null);

            return (
              <li
                key={item.id}
                className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className={`p-1 rounded-lg shrink-0 ${
                      isIncome
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-red-500/15 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="h-3 w-3" />
                    ) : (
                      <ArrowUpRight className="h-3 w-3" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                      {item.note || category?.name || "Transaction"}
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                      {category && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: category.color || "#6366f1" }}
                          />
                          {category.name}
                        </span>
                      )}
                      {item.paymentMethod && (
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[9px] font-medium leading-none">
                          <Wallet className="h-2.5 w-2.5" />
                          {item.paymentMethod}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-xs font-extrabold shrink-0 ${
                    isIncome
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {isIncome ? "+" : "-"}
                  {formatCurrencyAmount(item.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
