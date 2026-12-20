"use client";

import type { PlanTierCode } from "@/types/payment";

interface PlanTierBadgeProps {
  tier?: PlanTierCode | null;
  className?: string;
}

const TIER_BADGE_STYLES: Record<PlanTierCode, string> = {
  FREE: "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-300/70 dark:border-zinc-700",
  PLUS: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/35",
  PRO: "bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-400/40 shadow-2xs shadow-violet-500/25",
};

export default function PlanTierBadge({
  tier,
  className = "",
}: PlanTierBadgeProps) {
  if (!tier) return null;

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-[9px] font-extrabold uppercase tracking-wider leading-none shrink-0 ${TIER_BADGE_STYLES[tier]} ${className}`}
    >
      {tier}
    </span>
  );
}
