"use client";

import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { ComparisonTrend } from "@/types/expense";

export const SHORT_MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatMonthShort(
  month?: number,
  year?: number,
  compareYear?: number
): string {
  if (!month) return "prev";
  const label = SHORT_MONTH_LABELS[month - 1] ?? `M${month}`;
  if (year && compareYear && year !== compareYear) {
    return `${label} ${year}`;
  }
  return label;
}

export function formatCompactCurrency(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `${Number((abs / 1_000_000_000).toFixed(2))}B`;
  }
  if (abs >= 1_000_000) {
    return `${Number((abs / 1_000_000).toFixed(2))}M`;
  }
  if (abs >= 10_000) {
    return `${Number((abs / 1_000).toFixed(1))}k`;
  }
  return formatCurrencyAmount(abs);
}

export function getComparisonToneClasses(
  trend: ComparisonTrend,
  positiveWhenUp: boolean
): string {
  if (trend === "SAME") {
    return "bg-zinc-100 dark:bg-zinc-800/90 text-zinc-500 dark:text-zinc-400";
  }
  const isFavorable =
    (trend === "UP" && positiveWhenUp) || (trend === "DOWN" && !positiveWhenUp);
  return isFavorable
    ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
    : "bg-red-500/12 text-red-600 dark:text-red-400";
}

export function formatPercentLabel(
  percentageChange: number | null,
  trend: ComparisonTrend
): string {
  if (trend === "SAME") return "0%";
  if (percentageChange === null) return "New";
  const rounded = Number(percentageChange.toFixed(2));
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

interface ExpenseComparisonBadgeProps {
  trend: ComparisonTrend;
  difference: number;
  percentageChange: number | null;
  positiveWhenUp: boolean;
  vsLabel?: string;
  compact?: boolean;
}

export default function ExpenseComparisonBadge({
  trend,
  difference,
  percentageChange,
  positiveWhenUp,
  vsLabel,
  compact = false,
}: ExpenseComparisonBadgeProps) {
  const tone = getComparisonToneClasses(trend, positiveWhenUp);
  const arrow = trend === "UP" ? "▲" : trend === "DOWN" ? "▼" : "";
  const pctLabel = formatPercentLabel(percentageChange, trend);
  const diffSign = difference > 0 ? "+" : difference < 0 ? "-" : "";
  const diffText =
    trend === "SAME"
      ? ""
      : compact
        ? `(${diffSign}${formatCompactCurrency(difference)})`
        : `(${diffSign}${formatCurrencyAmount(difference)})`;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold leading-tight max-w-full ${
        compact ? "text-[10px]" : "text-[11px]"
      } ${tone}`}
    >
      {arrow && <span className="text-[9px] shrink-0">{arrow}</span>}
      <span className="truncate">
        {pctLabel}
        {diffText ? ` ${diffText}` : ""}
        {vsLabel ? ` vs ${vsLabel}` : ""}
      </span>
    </span>
  );
}
