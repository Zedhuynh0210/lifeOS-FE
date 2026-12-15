"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryIcon from "@/components/expenses/category-icon";
import type { CategoryItem } from "@/types/category";
import { PAYMENT_METHOD_OPTIONS, type ExpenseType } from "@/types/expense";

interface ExpenseEditorSelectorsProps {
  type: ExpenseType;
  categoryId: string;
  matchingCategories: CategoryItem[];
  paymentMethod: string;
  onSelectCategory: (id: string) => void;
  onSelectPaymentMethod: (method: string) => void;
  onQuickCreateCategory: () => void;
}

export default function ExpenseEditorSelectors({
  type,
  categoryId,
  matchingCategories,
  paymentMethod,
  onSelectCategory,
  onSelectPaymentMethod,
  onQuickCreateCategory,
}: ExpenseEditorSelectorsProps) {
  const isIncome = type === "INCOME";

  return (
    <>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Category ({isIncome ? "Income" : "Expense"}) *
          </label>
          <button
            type="button"
            onClick={onQuickCreateCategory}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            New Category
          </button>
        </div>

        {matchingCategories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-3.5 text-center space-y-2">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              No {type.toLowerCase()} categories available yet.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={onQuickCreateCategory}
              className="h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create {isIncome ? "Income" : "Expense"} Category
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-0.5">
            {matchingCategories.map((cat) => {
              const selected = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? "border-indigo-500 bg-indigo-500/10 text-zinc-900 dark:text-white shadow-xs"
                      : "border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-300 hover:border-indigo-500/40"
                  }`}
                >
                  <span
                    className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
                    style={{
                      backgroundColor: `${cat.color}18`,
                      color: cat.color,
                    }}
                  >
                    <CategoryIcon icon={cat.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-semibold truncate">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Payment Method
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PAYMENT_METHOD_OPTIONS.map((opt) => {
            const active = paymentMethod === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSelectPaymentMethod(opt.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                    : "bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-indigo-500/40"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
