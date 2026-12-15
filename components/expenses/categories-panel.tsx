"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryIcon from "@/components/expenses/category-icon";
import { formatVnDate } from "@/lib/date";
import type { CategoryItem, CategoryTypeFilter } from "@/types/category";

interface CategoriesPanelProps {
  categories: CategoryItem[];
  totalCategoriesCount: number;
  incomeCategoriesCount: number;
  expenseCategoriesCount: number;
  typeFilter: CategoryTypeFilter;
  onTypeFilterChange: (type: CategoryTypeFilter) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onCreateCategory: () => void;
  onEditCategory: (category: CategoryItem) => void;
  onDeleteCategory: (category: CategoryItem) => void;
}

const TYPE_PILLS: Array<{ id: CategoryTypeFilter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "INCOME", label: "Income" },
  { id: "EXPENSE", label: "Expense" },
];

export default function CategoriesPanel({
  categories,
  totalCategoriesCount,
  incomeCategoriesCount,
  expenseCategoriesCount,
  typeFilter,
  onTypeFilterChange,
  searchQuery,
  onSearchChange,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
}: CategoriesPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Category Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Total Categories
            </p>
            <p className="text-xl font-extrabold text-zinc-900 dark:text-white mt-0.5">
              {totalCategoriesCount}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Tag className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Income Categories
            </p>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {incomeCategoriesCount}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-red-200/80 dark:border-red-500/25 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Expense Categories
            </p>
            <p className="text-xl font-extrabold text-red-600 dark:text-red-400 mt-0.5">
              {expenseCategoriesCount}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 self-start">
          {TYPE_PILLS.map((pill) => {
            const active = typeFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onTypeFilterChange(pill.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search categories..."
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

      {/* Category Cards Grid */}
      {isError ? (
        <div className="rounded-2xl border border-red-200/80 dark:border-red-500/25 bg-red-50/60 dark:bg-red-500/10 p-6 text-center space-y-2">
          <p className="text-sm font-bold text-red-700 dark:text-red-300">
            {errorMessage || "Failed to load categories."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="h-24 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-14 px-6 flex flex-col items-center justify-center text-center gap-2">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Tag className="h-5 w-5" />
          </div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            {searchQuery.trim()
              ? "No matching categories found"
              : typeFilter === "ALL"
                ? "No categories yet"
                : `No ${typeFilter.toLowerCase()} categories yet`}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm">
            Categories organize your income and expenses and are required when logging transactions.
          </p>
          {!searchQuery.trim() && (
            <Button
              type="button"
              onClick={onCreateCategory}
              className="mt-2 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              New Category
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {categories.map((cat) => {
            const isIncome = cat.type === "INCOME";
            const createdLabel = formatVnDate(cat.createdAt);

            return (
              <div
                key={cat.id}
                className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex items-center justify-between gap-3 transition-all hover:border-indigo-500/40 hover:shadow-sm"
              >
                <div
                  className="absolute top-0 left-0 bottom-0 w-1"
                  style={{ backgroundColor: cat.color }}
                />

                <div className="flex items-center gap-3 min-w-0 pl-1.5">
                  <div
                    className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
                    style={{
                      backgroundColor: `${cat.color}16`,
                      borderColor: `${cat.color}35`,
                      color: cat.color,
                    }}
                  >
                    <CategoryIcon
                      icon={cat.icon}
                      alt={cat.name}
                      className="h-5 w-5"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">
                      {cat.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          isIncome
                            ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                            : "bg-red-500/12 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="h-2.5 w-2.5" />
                        ) : (
                          <ArrowUpRight className="h-2.5 w-2.5" />
                        )}
                        {cat.type}
                      </span>
                      {createdLabel && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                          <Calendar className="h-2.5 w-2.5" />
                          {createdLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => onEditCategory(cat)}
                    aria-label={`Edit ${cat.name}`}
                    title="Edit category"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat)}
                    aria-label={`Delete ${cat.name}`}
                    title="Delete category"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
