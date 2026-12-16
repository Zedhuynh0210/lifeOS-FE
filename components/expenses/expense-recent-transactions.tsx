"use client";

import { ArrowDownLeft, ArrowUpRight, Clock, ReceiptText } from "lucide-react";
import CategoryIcon from "@/components/expenses/category-icon";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import { formatVnDateTime } from "@/lib/date";
import type { CalendarExpenseItem } from "@/types/calendar";
import type { CategoryItem } from "@/types/category";
import { formatPaymentMethodLabel } from "@/types/expense";

interface ExpenseRecentTransactionsProps {
  transactions: CalendarExpenseItem[];
  categories?: CategoryItem[];
  isLoading: boolean;
  onViewExpense?: (expense: CalendarExpenseItem) => void;
}

export default function ExpenseRecentTransactions({
  transactions,
  categories = [],
  isLoading,
  onViewExpense,
}: ExpenseRecentTransactionsProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
            Recent Transactions
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-zinc-400">
          Latest {transactions.length}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
            />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <p className="py-6 text-center text-xs text-zinc-400">
          No recent transactions recorded yet.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {transactions.map((item) => {
            const isIncome = item.type === "INCOME";
            const category =
              item.category ??
              (item.categoryId ? categoryMap.get(item.categoryId) : null);
            const dateLabel = formatVnDateTime(
              item.transactionDate || item.createdAt
            );
            const clickable = Boolean(onViewExpense);

            return (
              <li
                key={item.id}
                onClick={clickable ? () => onViewExpense?.(item) : undefined}
                className={`py-2.5 flex items-center justify-between gap-3 ${
                  clickable
                    ? "cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/40 -mx-2 px-2 rounded-xl transition-colors"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isIncome
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-red-500/10 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {category?.icon ? (
                      <CategoryIcon
                        icon={category.icon}
                        alt={category.name}
                        className="h-4 w-4"
                      />
                    ) : isIncome ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                      {item.note || category?.name || "Transaction"}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-zinc-400">
                      {category && (
                        <span className="font-semibold text-zinc-500 dark:text-zinc-300">
                          {category.name}
                        </span>
                      )}
                      {item.paymentMethod && (
                        <span>
                          · {formatPaymentMethodLabel(item.paymentMethod)}
                        </span>
                      )}
                      {dateLabel && (
                        <span className="inline-flex items-center gap-1">
                          · <Clock className="h-3 w-3" />
                          {dateLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-sm font-extrabold shrink-0 ${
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
