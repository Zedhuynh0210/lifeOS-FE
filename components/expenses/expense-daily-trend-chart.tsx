"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { ExpenseDailyHistoryPoint } from "@/types/expense";

interface ExpenseDailyTrendChartProps {
  dailyHistory: ExpenseDailyHistoryPoint[];
  isLoading: boolean;
}

function formatShortDay(dateKey: string): string {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export default function ExpenseDailyTrendChart({
  dailyHistory,
  isLoading,
}: ExpenseDailyTrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxAmount = dailyHistory.reduce(
    (max, item) => Math.max(max, item.income, item.expense),
    0
  );

  const activePoint =
    hoveredIdx !== null ? dailyHistory[hoveredIdx] ?? null : null;

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-500" />
            <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
              7-Day Cashflow
            </h3>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Daily income vs. expense trend over the last 7 days.
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold shrink-0">
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
            Expense
          </span>
        </div>
      </div>

      {/* Hover Readout Strip */}
      <div className="h-8 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between text-xs">
        {activePoint ? (
          <>
            <span className="font-bold text-zinc-700 dark:text-zinc-200">
              {formatShortDay(activePoint.date)}
            </span>
            <div className="flex items-center gap-3 font-semibold">
              <span className="text-emerald-600 dark:text-emerald-400">
                +{formatCurrencyAmount(activePoint.income)}
              </span>
              <span className="text-red-600 dark:text-red-400">
                -{formatCurrencyAmount(activePoint.expense)}
              </span>
            </div>
          </>
        ) : (
          <span className="text-zinc-400 dark:text-zinc-500 text-[11px]">
            Hover over a day to inspect income & expense amounts.
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="h-44 flex items-end justify-between gap-2 animate-pulse px-2">
          {[45, 70, 35, 85, 55, 65, 40].map((h, i) => (
            <div
              key={i}
              className="flex-1 flex items-end justify-center gap-1 h-full"
            >
              <div
                className="w-3 rounded-t-md bg-zinc-200 dark:bg-zinc-800"
                style={{ height: `${h}%` }}
              />
              <div
                className="w-3 rounded-t-md bg-zinc-200 dark:bg-zinc-800"
                style={{ height: `${Math.max(20, h - 18)}%` }}
              />
            </div>
          ))}
        </div>
      ) : dailyHistory.length === 0 ? (
        <div className="h-44 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-xs text-zinc-400">
          No cashflow data for the past 7 days yet.
        </div>
      ) : (
        <div className="h-44 flex items-end justify-between gap-1.5 sm:gap-2 pt-3">
          {dailyHistory.map((point, idx) => {
            const incomePct =
              maxAmount > 0 ? Math.round((point.income / maxAmount) * 100) : 0;
            const expensePct =
              maxAmount > 0 ? Math.round((point.expense / maxAmount) * 100) : 0;
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={point.date || idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex-1 h-full flex flex-col items-center justify-end gap-2 rounded-xl px-1 py-1.5 transition-colors cursor-default ${
                  isHovered
                    ? "bg-zinc-100/90 dark:bg-zinc-800/60"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                }`}
              >
                <div className="w-full flex-1 flex items-end justify-center gap-1">
                  <div
                    className="w-2.5 sm:w-3.5 rounded-t-md bg-emerald-500/85 dark:bg-emerald-400/85 transition-all duration-300"
                    style={{
                      height:
                        point.income > 0 ? `${Math.max(8, incomePct)}%` : "3px",
                      opacity: point.income > 0 ? 1 : 0.2,
                    }}
                    title={`Income: +${formatCurrencyAmount(point.income)}`}
                  />
                  <div
                    className="w-2.5 sm:w-3.5 rounded-t-md bg-rose-500/85 dark:bg-rose-400/85 transition-all duration-300"
                    style={{
                      height:
                        point.expense > 0
                          ? `${Math.max(8, expensePct)}%`
                          : "3px",
                      opacity: point.expense > 0 ? 1 : 0.2,
                    }}
                    title={`Expense: -${formatCurrencyAmount(point.expense)}`}
                  />
                </div>
                <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {formatShortDay(point.date)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
