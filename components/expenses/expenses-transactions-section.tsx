"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Pencil,
  Plus,
  Scale,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Pagination, { type PaginationMeta } from "@/components/ui/pagination";
import CategoryIcon from "@/components/expenses/category-icon";
import ExpensesTransactionsToolbar from "@/components/expenses/expenses-transactions-toolbar";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import { formatVnDateTime } from "@/lib/date";
import type { CalendarExpenseItem } from "@/types/calendar";
import type { CategoryItem } from "@/types/category";
import {
  formatPaymentMethodLabel,
  type ExpenseScopeMode,
  type ExpenseTypeFilter,
} from "@/types/expense";

interface ExpensesTransactionsSectionProps {
  scopeMode: ExpenseScopeMode;
  onScopeModeChange: (mode: ExpenseScopeMode) => void;
  typeFilter: ExpenseTypeFilter;
  onTypeFilterChange: (type: ExpenseTypeFilter) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  expenses: CalendarExpenseItem[];
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  isFetching: boolean;
  categories: CategoryItem[];
  summary: {
    expensesCount: number;
    totalIncome: number;
    totalExpense: number;
    balance: number;
  };
  selectedCategoryId: string;
  onSelectCategoryId: (id: string) => void;
  isLoading: boolean;
  onCreateExpense: () => void;
  onViewExpense: (expense: CalendarExpenseItem) => void;
  onEditExpense: (expense: CalendarExpenseItem) => void;
  onDeleteExpense: (expense: CalendarExpenseItem) => void;
}

export default function ExpensesTransactionsSection({
  scopeMode,
  onScopeModeChange,
  typeFilter,
  onTypeFilterChange,
  searchQuery,
  onSearchChange,
  expenses,
  pagination,
  onPageChange,
  isFetching,
  categories,
  summary,
  selectedCategoryId,
  onSelectCategoryId,
  isLoading,
  onCreateExpense,
  onViewExpense,
  onEditExpense,
  onDeleteExpense,
}: ExpensesTransactionsSectionProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const isDayScope = scopeMode === "day";

  return (
    <div className="flex flex-col gap-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {isDayScope ? "Daily Income" : "Page Income"}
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
              {isDayScope ? "Daily Expense" : "Page Expense"}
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
              {isDayScope ? "Daily Balance" : "Net Balance"}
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

      {/* Filters & Search Toolbar */}
      <ExpensesTransactionsToolbar
        scopeMode={scopeMode}
        onScopeModeChange={onScopeModeChange}
        typeFilter={typeFilter}
        onTypeFilterChange={onTypeFilterChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategoryId={onSelectCategoryId}
        totalCount={summary.expensesCount}
      />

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
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-12 px-6 flex flex-col items-center justify-center text-center gap-2.5">
          <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            {isDayScope
              ? "No transactions for this day."
              : "No matching transactions found."}
          </p>
          <Button
            type="button"
            onClick={onCreateExpense}
            className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New Transaction
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {expenses.map((item) => {
            const isIncome = item.type === "INCOME";
            const category =
              item.category ??
              (item.categoryId ? categoryMap.get(item.categoryId) : null);
            const timeLabel = formatVnDateTime(
              item.transactionDate || item.createdAt
            );

            return (
              <li
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onViewExpense(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onViewExpense(item);
                  }
                }}
                className="group rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex items-center justify-between gap-4 transition-colors hover:border-indigo-500/35 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden ${
                      isIncome
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-red-500/10 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {category?.icon ? (
                      <CategoryIcon
                        icon={category.icon}
                        alt={category.name}
                        className="h-4.5 w-4.5"
                      />
                    ) : isIncome ? (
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
                              backgroundColor: category.color || "#6366f1",
                            }}
                          />
                          {category.name}
                        </span>
                      )}
                      {item.paymentMethod && (
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 font-medium">
                          {formatPaymentMethodLabel(item.paymentMethod)}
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

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`text-base font-extrabold ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrencyAmount(item.amount)}
                  </span>
                  <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditExpense(item);
                      }}
                      aria-label={`Edit ${item.note || "transaction"}`}
                      title="Edit transaction"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteExpense(item);
                      }}
                      aria-label={`Delete ${item.note || "transaction"}`}
                      title="Move to Trash"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Pagination
        pagination={pagination}
        onPageChange={onPageChange}
        isLoading={isFetching}
        itemLabel="transactions"
      />
    </div>
  );
}
