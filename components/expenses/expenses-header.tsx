"use client";

import { Plus, ReceiptText, RefreshCw, Tag, Wallet } from "lucide-react";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import { Button } from "@/components/ui/button";
import type { ExpensesWorkspaceTab } from "@/types/category";

interface ExpensesHeaderProps {
  activeTab: ExpensesWorkspaceTab;
  onTabChange: (tab: ExpensesWorkspaceTab) => void;
  categoriesTotal: number;
  isFetchingAny: boolean;
  onRefresh: () => void;
  onCreateExpense: () => void;
  onCreateCategory: () => void;
}

export default function ExpensesHeader({
  activeTab,
  onTabChange,
  categoriesTotal,
  isFetchingAny,
  onRefresh,
  onCreateExpense,
  onCreateCategory,
}: ExpensesHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-xl border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 shrink-0">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              My Expenses
            </h1>
            <ActiveDateBadge />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track income, expenses, and categories linked to your calendar.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => onTabChange("transactions")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "transactions"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <ReceiptText className="h-3.5 w-3.5" />
            <span>Transactions</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("categories")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "categories"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Categories</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                activeTab === "categories"
                  ? "bg-white/20 text-white"
                  : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
              }`}
            >
              {categoriesTotal}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetchingAny}
          aria-label="Refresh expenses and categories"
          title="Refresh"
          className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetchingAny ? "animate-spin" : ""}`}
          />
        </button>

        {activeTab === "categories" ? (
          <Button
            type="button"
            onClick={onCreateCategory}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Category</span>
          </Button>
        ) : (
          <Button
            type="button"
            onClick={onCreateExpense}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Transaction</span>
          </Button>
        )}
      </div>
    </div>
  );
}
