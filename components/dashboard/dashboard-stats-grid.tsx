"use client";

import Link from "next/link";
import {
  ListTodo,
  FileText,
  Flame,
  Wallet,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import type {
  DashboardStatId,
  DashboardStatItem,
} from "@/hooks/dashboard/use-dashboard-overview";

const STAT_VISUALS: Record<
  DashboardStatId,
  { icon: LucideIcon; accent: string; bar: string }
> = {
  tasks: {
    icon: ListTodo,
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    bar: "bg-indigo-600",
  },
  habits: {
    icon: Flame,
    accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    bar: "bg-amber-500",
  },
  notes: {
    icon: FileText,
    accent: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
    bar: "bg-sky-500",
  },
  expenses: {
    icon: Wallet,
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    bar: "bg-emerald-500",
  },
};

export default function DashboardStatsGrid({
  stats,
}: {
  stats: DashboardStatItem[];
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const visual = STAT_VISUALS[stat.id];
        const Icon = visual.icon;
        return (
          <Link
            key={stat.id}
            href={stat.href}
            className="group rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 hover:shadow-md transition-all flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </p>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1.5">
                  {stat.value}
                </p>
              </div>
              <div className={`p-2.5 rounded-xl border ${visual.accent}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${visual.bar}`}
                  style={{ width: `${stat.progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>{stat.subtext}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
