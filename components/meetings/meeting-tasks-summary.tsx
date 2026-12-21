"use client";

import { CheckCircle2 } from "lucide-react";
import type { MeetingTasksSummary } from "@/types/meeting-task";

interface MeetingTasksSummaryCardProps {
  summary: MeetingTasksSummary;
}

export default function MeetingTasksSummaryCard({
  summary,
}: MeetingTasksSummaryCardProps) {
  const stats = [
    { label: "Total", value: summary.total, tone: "text-zinc-900 dark:text-white" },
    { label: "To Do", value: summary.todo, tone: "text-zinc-600 dark:text-zinc-300" },
    {
      label: "In Progress",
      value: summary.inProgress,
      tone: "text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "In Review",
      value: summary.inReview,
      tone: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Done",
      value: summary.done,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-zinc-950 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            Team Task Progress
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {summary.done} of {summary.total} assigned tasks completed across
            the team.
          </p>
        </div>
        <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
          {summary.completionRate}%
        </span>
      </div>

      <div className="h-2.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${summary.completionRate}%` }}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 px-3 py-2"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {stat.label}
            </p>
            <p className={`text-base font-black tabular-nums mt-0.5 ${stat.tone}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
