"use client";

import { Calendar, CalendarRange, History, Search, X } from "lucide-react";
import DateInput from "@/components/ui/date-input";
import type { CategoryItem } from "@/types/category";
import type {
  ExpenseDateRange,
  ExpenseScopeMode,
  ExpenseTypeFilter,
} from "@/types/expense";

interface ExpensesTransactionsToolbarProps {
  scopeMode: ExpenseScopeMode;
  onScopeModeChange: (mode: ExpenseScopeMode) => void;
  dateRange: ExpenseDateRange;
  onDateRangeChange: (range: ExpenseDateRange) => void;
  typeFilter: ExpenseTypeFilter;
  onTypeFilterChange: (type: ExpenseTypeFilter) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  categories: CategoryItem[];
  selectedCategoryId: string;
  onSelectCategoryId: (id: string) => void;
  totalCount: number;
}

const TYPE_PILLS: Array<{ id: ExpenseTypeFilter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "INCOME", label: "Income" },
  { id: "EXPENSE", label: "Expense" },
];

export default function ExpensesTransactionsToolbar({
  scopeMode,
  onScopeModeChange,
  dateRange,
  onDateRangeChange,
  typeFilter,
  onTypeFilterChange,
  searchQuery,
  onSearchChange,
  categories,
  selectedCategoryId,
  onSelectCategoryId,
  totalCount,
}: ExpensesTransactionsToolbarProps) {
  const visibleCategoryPills =
    typeFilter === "ALL"
      ? categories
      : categories.filter((c) => c.type === typeFilter);
  const isInvalidRange =
    Boolean(dateRange.startDate) &&
    Boolean(dateRange.endDate) &&
    dateRange.startDate > dateRange.endDate;

  return (
    <div className="flex flex-col gap-2.5 p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-900/70 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Scope Mode: Selected Day vs All History */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 max-w-full overflow-x-auto">
            <button
              type="button"
              onClick={() => onScopeModeChange("day")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                scopeMode === "day"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Selected Day
            </button>
            <button
              type="button"
              onClick={() => onScopeModeChange("range")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                scopeMode === "range"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <CalendarRange className="h-3.5 w-3.5" />
              Date Range
            </button>
            <button
              type="button"
              onClick={() => onScopeModeChange("all")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                scopeMode === "all"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              All History
            </button>
          </div>

          {/* Type Filter Pills */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70">
            {TYPE_PILLS.map((pill) => {
              const active = typeFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => onTypeFilterChange(pill.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? pill.id === "INCOME"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : pill.id === "EXPENSE"
                          ? "bg-red-600 text-white shadow-xs"
                          : "bg-indigo-600 text-white shadow-xs"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 lg:max-w-xs">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search transaction notes..."
            className="w-full h-9 pl-9 pr-8 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Date Range Pickers */}
      {scopeMode === "range" && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            <span>From</span>
            <DateInput
              ariaLabel="Filter transactions start date"
              value={dateRange.startDate}
              max={dateRange.endDate || undefined}
              onChange={(val) =>
                onDateRangeChange({ ...dateRange, startDate: val })
              }
              className="w-[144px]"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            <span>To</span>
            <DateInput
              ariaLabel="Filter transactions end date"
              value={dateRange.endDate}
              min={dateRange.startDate || undefined}
              onChange={(val) =>
                onDateRangeChange({ ...dateRange, endDate: val })
              }
              className="w-[144px]"
            />
          </div>
          {(dateRange.startDate || dateRange.endDate) && (
            <button
              type="button"
              onClick={() => onDateRangeChange({ startDate: "", endDate: "" })}
              className="h-8 px-2.5 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Clear dates
            </button>
          )}
          {isInvalidRange && (
            <span className="text-[11px] font-medium text-red-500">
              Start date should be on or before end date.
            </span>
          )}
        </div>
      )}

      {/* Category Filter Pills */}
      {visibleCategoryPills.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={() => onSelectCategoryId("all")}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategoryId === "all"
                ? "bg-indigo-600 text-white"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            All ({totalCount})
          </button>
          {visibleCategoryPills.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategoryId(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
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
    </div>
  );
}
