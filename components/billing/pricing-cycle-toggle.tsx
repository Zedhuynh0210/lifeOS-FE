"use client";

import type { BillingCycle } from "@/types/payment";

interface PricingCycleToggleProps {
  billingCycle: BillingCycle;
  yearlyDiscountPercent: number;
  onChange: (cycle: BillingCycle) => void;
}

export default function PricingCycleToggle({
  billingCycle,
  yearlyDiscountPercent,
  onChange,
}: PricingCycleToggleProps) {
  const isYearly = billingCycle === "YEARLY";

  return (
    <div className="inline-flex items-center p-1.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
      <button
        type="button"
        onClick={() => onChange("MONTHLY")}
        aria-pressed={!isYearly}
        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
          !isYearly
            ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm ring-1 ring-zinc-200/80 dark:ring-zinc-700/70"
            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
        }`}
      >
        Monthly
      </button>

      <button
        type="button"
        onClick={() => onChange("YEARLY")}
        aria-pressed={isYearly}
        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
          isYearly
            ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm ring-1 ring-zinc-200/80 dark:ring-zinc-700/70"
            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
        }`}
      >
        <span>Yearly</span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold leading-none">
          -{yearlyDiscountPercent}%
        </span>
      </button>
    </div>
  );
}
