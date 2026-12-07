"use client";

import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import type { WeeklyCompletionBar } from "@/hooks/dashboard/use-dashboard-overview";

interface WeeklyCompletionsCardProps {
  weeklyCompletions: WeeklyCompletionBar[];
  weeklyCompletedTotal: number;
}

export default function WeeklyCompletionsCard({
  weeklyCompletions,
  weeklyCompletedTotal,
}: WeeklyCompletionsCardProps) {
  return (
    <section className="lg:col-span-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Weekly Completions
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Tasks finished in the last 7 days
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
          {weeklyCompletedTotal} done
        </span>
      </div>

      {weeklyCompletions.length === 0 ? (
        <div className="flex-1 min-h-[170px] flex flex-col items-center justify-center text-center text-xs text-zinc-400 dark:text-zinc-500">
          No weekly completion data yet.
        </div>
      ) : (
        <div className="flex-1 flex items-end justify-between gap-2 pt-4 min-h-[180px]">
          {weeklyCompletions.map((bar) => (
            <div
              key={bar.date || bar.dayName}
              title={`${bar.dayName} (${bar.formattedDate}): ${bar.completedCount} completed`}
              className="flex-1 h-full flex flex-col items-center justify-end gap-2 group"
            >
              <span
                className={`text-[11px] font-bold transition-colors ${
                  bar.completedCount > 0
                    ? bar.isPeak
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-zinc-700 dark:text-zinc-300"
                    : "text-zinc-300 dark:text-zinc-600"
                }`}
              >
                {bar.completedCount}
              </span>

              <div className="w-full max-w-[34px] h-28 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/70 flex items-end overflow-hidden p-0.5">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{
                    height:
                      bar.completedCount > 0
                        ? `${Math.max(14, bar.heightPercent)}%`
                        : "4px",
                  }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className={`w-full rounded-[9px] transition-colors ${
                    bar.completedCount === 0
                      ? "bg-zinc-200 dark:bg-zinc-700/70"
                      : bar.isPeak
                        ? "bg-indigo-600 shadow-sm shadow-indigo-600/30"
                        : "bg-indigo-500/70 group-hover:bg-indigo-600"
                  }`}
                />
              </div>

              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                {bar.shortDay}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
