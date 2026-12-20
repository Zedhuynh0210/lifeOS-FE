"use client";

import {
  ArrowRight,
  Check,
  CheckCircle2,
  Crown,
  Layers,
  Loader2,
  Sparkles,
} from "lucide-react";
import type {
  BillingCycle,
  BillingPlanCode,
  PlanTierCode,
  PlanTierItem,
} from "@/types/payment";

interface PricingTierCardProps {
  tier: PlanTierItem;
  billingCycle: BillingCycle;
  currentTier: PlanTierCode | null;
  isAuthenticated: boolean;
  checkingOutPlanCode: BillingPlanCode | null;
  onSelectPlan: (tierCode: PlanTierCode, planCode?: BillingPlanCode) => void;
}

function formatPlanPrice(amount: number, currency: string): string {
  const upper = (currency || "VND").toUpperCase();
  if (upper === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))}₫`;
}

const TIER_RANK: Record<PlanTierCode, number> = {
  FREE: 0,
  PLUS: 1,
  PRO: 2,
};

export default function PricingTierCard({
  tier,
  billingCycle,
  currentTier,
  isAuthenticated,
  checkingOutPlanCode,
  onSelectPlan,
}: PricingTierCardProps) {
  const isFree = tier.code === "FREE";
  const isPro = tier.code === "PRO";
  const isCurrentPlan = Boolean(isAuthenticated && currentTier === tier.code);
  const isLowerThanCurrent = Boolean(
    isAuthenticated &&
      currentTier &&
      TIER_RANK[tier.code] < TIER_RANK[currentTier]
  );

  const activePlan = isFree
    ? null
    : billingCycle === "YEARLY"
      ? (tier.yearlyPlan ?? tier.monthlyPlan)
      : (tier.monthlyPlan ?? tier.yearlyPlan);

  const isCheckingOutThis = Boolean(
    activePlan && checkingOutPlanCode === activePlan.planCode
  );
  const isCheckoutInFlight = Boolean(checkingOutPlanCode);

  const annualComparePrice =
    !isFree && billingCycle === "YEARLY" && activePlan
      ? (activePlan.originalPrice ??
        (tier.monthlyPlan && tier.monthlyPlan.price * 12 > activePlan.price
          ? tier.monthlyPlan.price * 12
          : undefined))
      : undefined;

  const TierIcon = isPro ? Crown : tier.code === "PLUS" ? Sparkles : Layers;

  const isButtonDisabled =
    isCurrentPlan ||
    isCheckoutInFlight ||
    (isFree && isAuthenticated) ||
    (!isFree && !activePlan);

  const buttonLabel = (() => {
    if (isCheckingOutThis) return "Redirecting to PayOS...";
    if (isCurrentPlan) return "Current Plan";
    if (isFree) {
      return isAuthenticated ? "Included in your plan" : "Get Started Free";
    }
    if (!activePlan) return "Unavailable";
    if (isLowerThanCurrent) return `Switch to ${tier.name}`;
    return `Upgrade to ${tier.name}`;
  })();

  return (
    <article
      className={`relative flex flex-col rounded-3xl p-6 sm:p-7 transition-all duration-200 ${
        tier.highlighted
          ? "bg-white dark:bg-zinc-900/95 border-2 border-indigo-500/80 shadow-xl shadow-indigo-500/10 dark:shadow-indigo-950/50"
          : isPro
            ? "bg-white dark:bg-zinc-900/90 border border-violet-500/35 shadow-lg shadow-violet-500/5"
            : "bg-white/90 dark:bg-zinc-900/75 border border-zinc-200/90 dark:border-zinc-800 shadow-sm"
      } ${isCheckingOutThis ? "ring-2 ring-indigo-500/40" : ""}`}
    >
      {/* Top gradient bar for highlighted/pro tiers */}
      {(tier.highlighted || isPro) && (
        <div
          className={`absolute top-0 left-6 right-6 h-[3px] rounded-full ${
            isPro
              ? "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500"
              : "bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
          }`}
        />
      )}

      {/* Header + Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isPro
                ? "bg-violet-500/15 text-violet-600 dark:text-violet-400"
                : tier.code === "PLUS"
                  ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
            }`}
          >
            <TierIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-zinc-950 dark:text-white tracking-tight">
              {tier.name}
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {tier.code}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {isCurrentPlan && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-[11px] font-bold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Current Plan</span>
            </span>
          )}
          {!isCurrentPlan && tier.badge && (
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-[11px] font-bold">
              {tier.badge}
            </span>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 min-h-[36px]">
        {tier.description}
      </p>

      {/* Price Block */}
      <div className="mt-5 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
        {isFree ? (
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 dark:text-white">
                0₫
              </span>
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                / forever
              </span>
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-zinc-400">
              No credit card required
            </p>
          </div>
        ) : activePlan ? (
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 dark:text-white tabular-nums">
                {formatPlanPrice(activePlan.price, activePlan.currency)}
              </span>
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                / {activePlan.cycle === "YEARLY" ? "year" : "month"}
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2 flex-wrap min-h-[18px]">
              {activePlan.cycle === "YEARLY" && activePlan.monthlyEquivalent ? (
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  ~{formatPlanPrice(activePlan.monthlyEquivalent, activePlan.currency)} / month
                </span>
              ) : (
                <span className="text-[11px] font-medium text-zinc-400">
                  Billed monthly
                </span>
              )}
              {annualComparePrice && (
                <span className="text-[11px] text-zinc-400 line-through tabular-nums">
                  {formatPlanPrice(annualComparePrice, activePlan.currency)}
                </span>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm font-semibold text-zinc-400">
            Pricing unavailable
          </p>
        )}
      </div>

      {/* Quotas / Limits */}
      {tier.limits.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-2">
          {tier.limits.map((limit) => (
            <div
              key={limit.key}
              className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 px-3 py-2"
            >
              <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
                {limit.label}
              </p>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100 mt-0.5 truncate">
                {limit.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Features List */}
      <ul className="mt-5 space-y-2.5 flex-1">
        {tier.features.map((feature, idx) => (
          <li
            key={`${tier.code}-feat-${idx}`}
            className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300"
          >
            <span
              className={`mt-0.5 h-4 w-4 rounded-full flex items-center justify-center shrink-0 ${
                isPro
                  ? "bg-violet-500/15 text-violet-600 dark:text-violet-400"
                  : tier.code === "PLUS"
                    ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                    : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              }`}
            >
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <span className="leading-relaxed">{feature}</span>
          </li>
        ))}
      </ul>

      {/* Action Button */}
      <div className="mt-7 pt-2">
        <button
          type="button"
          disabled={isButtonDisabled}
          onClick={() => onSelectPlan(tier.code, activePlan?.planCode)}
          className={`w-full h-11 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all ${
            isCurrentPlan
              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 cursor-not-allowed"
              : isButtonDisabled
                ? "bg-zinc-100 dark:bg-zinc-800/70 text-zinc-400 dark:text-zinc-500 cursor-not-allowed"
                : tier.highlighted
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/25 active:scale-[0.98] cursor-pointer"
                  : isPro
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-md shadow-violet-600/20 active:scale-[0.98] cursor-pointer"
                    : "bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 active:scale-[0.98] cursor-pointer"
          }`}
        >
          {isCheckingOutThis && <Loader2 className="h-4 w-4 animate-spin" />}
          {isCurrentPlan && <CheckCircle2 className="h-4 w-4" />}
          <span>{buttonLabel}</span>
          {!isButtonDisabled && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
