"use client";

import CategoryIcon from "@/components/expenses/category-icon";
import ExpenseComparisonBadge from "@/components/expenses/expense-comparison-badge";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { CategoryStatisticItem } from "@/types/expense";

interface ExpenseCategoryLegendProps {
  items: CategoryStatisticItem[];
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
  isIncome: boolean;
}

export default function ExpenseCategoryLegend({
  items,
  hoveredId,
  onHoverChange,
  isIncome,
}: ExpenseCategoryLegendProps) {
  return (
    <ul className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
      {items.map((item) => {
        const isActive = hoveredId === item.categoryId;
        return (
          <li
            key={item.categoryId}
            onMouseEnter={() => onHoverChange(item.categoryId)}
            onMouseLeave={() => onHoverChange(null)}
            className={`rounded-xl px-3 py-2 border transition-colors cursor-default ${
              isActive
                ? "bg-zinc-50 dark:bg-zinc-800/80 border-zinc-300 dark:border-zinc-700"
                : "border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: item.color }}
                >
                  <CategoryIcon
                    icon={item.icon}
                    alt={item.categoryName}
                    className="h-3.5 w-3.5"
                  />
                </span>
                <span className="font-bold text-zinc-800 dark:text-zinc-100 truncate">
                  {item.categoryName}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrencyAmount(item.totalAmount)}
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 min-w-[44px] text-center">
                  {item.percentage.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
              {item.trend && item.difference !== undefined && (
                <ExpenseComparisonBadge
                  trend={item.trend}
                  difference={item.difference}
                  percentageChange={item.percentageChange ?? null}
                  positiveWhenUp={isIncome}
                  compact
                />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
