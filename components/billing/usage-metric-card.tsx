"use client";

import { Infinity as InfinityIcon, type LucideIcon } from "lucide-react";

export interface UsageMetricCardProps {
  label: string;
  used: number;
  limit: number | null;
  icon: LucideIcon;
  iconTint: string;
}

export default function UsageMetricCard({
  label,
  used,
  limit,
  icon: MetricIcon,
  iconTint,
}: UsageMetricCardProps) {
  const isUnlimited = limit === null;
  const isLocked = limit === 0;
  const percent =
    !isUnlimited && limit && limit > 0
      ? Math.min(100, Math.round((used / limit) * 100))
      : 0;
  const isAtLimit = !isUnlimited && !isLocked && percent >= 100;
  const isNearLimit = !isUnlimited && !isLocked && percent >= 80 && !isAtLimit;

  const barColor = isAtLimit
    ? "bg-rose-500"
    : isNearLimit
      ? "bg-amber-500"
      : "bg-indigo-500";

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-4 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${iconTint}`}
          >
            <MetricIcon className="h-4 w-4" />
          </div>
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 truncate">
            {label}
          </span>
        </div>

        {isUnlimited ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold shrink-0">
            <InfinityIcon className="h-3 w-3" />
            <span>Unlimited</span>
          </span>
        ) : (
          <span
            className={`text-xs font-extrabold tabular-nums shrink-0 ${
              isAtLimit
                ? "text-rose-600 dark:text-rose-400"
                : isNearLimit
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {used} / {limit}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="h-2 w-full rounded-full bg-zinc-200/90 dark:bg-zinc-800 overflow-hidden">
          {isUnlimited ? (
            <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-500/50 via-indigo-500/50 to-violet-500/50" />
          ) : (
            <div
              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
              style={{ width: `${percent}%` }}
            />
          )}
        </div>

        <div className="flex items-center justify-between text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
          {isUnlimited ? (
            <span>{used} currently in use</span>
          ) : isLocked ? (
            <span className="text-zinc-400">Upgrade to unlock</span>
          ) : isAtLimit ? (
            <span className="text-rose-600 dark:text-rose-400 font-semibold">
              Limit reached
            </span>
          ) : (
            <span>{percent}% used</span>
          )}
          {!isUnlimited && !isLocked && limit !== null && (
            <span>{Math.max(0, limit - used)} left</span>
          )}
        </div>
      </div>
    </div>
  );
}
