"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Loader2,
  Scale,
  Wallet,
} from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import { formatVnDateTime } from "@/lib/date";
import type { UseExpensesPageReturn } from "@/hooks/expenses/use-expenses-page";

export type ExpensesViewProps = UseExpensesPageReturn;

export default function ExpensesView({
  isCheckingAuth,
  expenses,
  categories,
  summary,
  selectedCategoryId,
  setSelectedCategoryId,
  isLoading,
}: ExpensesViewProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-6xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading expenses...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                      My Expenses
                    </h1>
                    <ActiveDateBadge />
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Track income, expenses, and transactions for the selected calendar date.
                  </p>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Total Income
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
                      Total Expense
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
                      Daily Balance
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

              {/* Category Filters */}
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60">
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId("all")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      selectedCategoryId === "all"
                        ? "bg-indigo-600 text-white"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                    }`}
                  >
                    All ({summary.expensesCount})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        selectedCategoryId === cat.id
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color || "#6366f1" }}
                      />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Transactions List */}
              {isLoading ? (
                <div className="space-y-2.5 animate-pulse">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
                    />
                  ))}
                </div>
              ) : expenses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-12 text-center">
                  <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                    No transactions for this day.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {expenses.map((item) => {
                    const isIncome = item.type === "INCOME";
                    const category = item.categoryId
                      ? categoryMap.get(item.categoryId)
                      : null;
                    const timeLabel = formatVnDateTime(
                      item.transactionDate || item.createdAt
                    );

                    return (
                      <li
                        key={item.id}
                        className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div
                            className={`p-2.5 rounded-xl shrink-0 ${
                              isIncome
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : "bg-red-500/10 text-red-600 dark:text-red-400"
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="h-4.5 w-4.5" />
                            ) : (
                              <ArrowUpRight className="h-4.5 w-4.5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                              {item.note || category?.name || "Transaction"}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                              {category && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 font-semibold">
                                  <span
                                    className="h-2 w-2 rounded-full"
                                    style={{
                                      backgroundColor:
                                        category.color || "#6366f1",
                                    }}
                                  />
                                  {category.name}
                                </span>
                              )}
                              {item.paymentMethod && (
                                <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 font-medium">
                                  {item.paymentMethod}
                                </span>
                              )}
                              {timeLabel && (
                                <span className="inline-flex items-center gap-1 text-zinc-400">
                                  <Clock className="h-3 w-3" />
                                  {timeLabel}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`text-base font-extrabold shrink-0 ${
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
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
