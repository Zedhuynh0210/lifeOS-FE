"use client";

import {
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Pencil,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import { FEATURE_FLAG_LABELS } from "@/services/subscription-mapper";
import type { AdminPlanConfig } from "@/types/admin-plans";
import type { PlanTierCode, SubscriptionFeatures } from "@/types/payment";

interface AdminPlanCardProps {
  plan: AdminPlanConfig;
  isToggling: boolean;
  onEdit: (plan: AdminPlanConfig) => void;
  onToggleActive: (plan: AdminPlanConfig) => void;
}

const TIER_VISUALS: Record<
  PlanTierCode,
  { topBar: string; iconBg: string; Icon: LucideIcon }
> = {
  FREE: {
    topBar: "from-zinc-400 to-zinc-500",
    iconBg: "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
    Icon: Layers,
  },
  PLUS: {
    topBar: "from-indigo-500 via-violet-500 to-emerald-500",
    iconBg: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
    Icon: Sparkles,
  },
  PRO: {
    topBar: "from-violet-500 via-fuchsia-500 to-indigo-500",
    iconBg: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    Icon: Crown,
  },
};

function formatPrice(amount: number, currency: string): string {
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

export default function AdminPlanCard({
  plan,
  isToggling,
  onEdit,
  onToggleActive,
}: AdminPlanCardProps) {
  const visual = TIER_VISUALS[plan.tier];
  const TierIcon = visual.Icon;
  const canToggle = plan.tier !== "FREE";

  const limitRows: Array<{ label: string; value: number | null }> = [
    { label: "Active Habits", value: plan.limits.maxActiveHabits },
    { label: "Note Folders", value: plan.limits.maxNoteFolders },
    { label: "Categories", value: plan.limits.maxCategories },
    { label: "Group Chats", value: plan.limits.maxGroupChats },
    { label: "Chat Files / Msg", value: plan.limits.maxChatFilesPerMessage },
  ];

  const featureRows = (
    Object.keys(FEATURE_FLAG_LABELS) as Array<keyof SubscriptionFeatures>
  ).map((key) => ({
    key,
    label: FEATURE_FLAG_LABELS[key],
    enabled: plan.features[key],
  }));

  const updatedLabel = plan.updatedAt ? formatVnDateTime(plan.updatedAt) : null;

  return (
    <article
      className={`relative rounded-2xl border bg-white dark:bg-zinc-900/75 shadow-xs overflow-hidden flex flex-col transition-all ${
        plan.isActive
          ? "border-zinc-200/90 dark:border-zinc-800"
          : "border-dashed border-amber-400/60 dark:border-amber-500/40 opacity-85"
      }`}
    >
      <div
        className={`h-1 w-full bg-gradient-to-r ${visual.topBar}`}
      />

      <div className="p-5 flex-1 flex flex-col gap-5">
        {/* Header + Visibility Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${visual.iconBg}`}
            >
              <TierIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-extrabold text-zinc-950 dark:text-white truncate">
                  {plan.name}
                </h2>
                <span className="px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold uppercase text-zinc-500 dark:text-zinc-400">
                  {plan.tier}
                </span>
              </div>
              {plan.description && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                  {plan.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
                plan.isActive
                  ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
              }`}
            >
              {plan.isActive ? (
                <Eye className="h-3 w-3" />
              ) : (
                <EyeOff className="h-3 w-3" />
              )}
              <span>{plan.isActive ? "Active" : "Hidden"}</span>
            </span>

            {canToggle && (
              <button
                type="button"
                role="switch"
                aria-checked={plan.isActive}
                aria-label={`Toggle ${plan.tier} plan visibility`}
                title={
                  plan.isActive
                    ? `Hide ${plan.tier} plan`
                    : `Activate ${plan.tier} plan`
                }
                disabled={isToggling}
                onClick={() => onToggleActive(plan)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                  plan.isActive
                    ? "bg-emerald-500"
                    : "bg-zinc-300 dark:bg-zinc-700"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    plan.isActive ? "translate-x-4.5" : "translate-x-1"
                  }`}
                />
              </button>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Monthly
            </p>
            <p className="mt-1 text-base font-black text-zinc-950 dark:text-white tabular-nums">
              {formatPrice(plan.monthlyPrice, plan.currency)}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3">
            <div className="flex items-center justify-between gap-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Yearly
              </p>
              {plan.yearlyDiscountPercent && plan.yearlyDiscountPercent > 0 ? (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  -{Math.round(plan.yearlyDiscountPercent)}%
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-base font-black text-zinc-950 dark:text-white tabular-nums">
              {formatPrice(plan.yearlyPrice, plan.currency)}
            </p>
          </div>
        </div>

        {/* Limits */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Quota Limits
          </p>
          <div className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 divide-y divide-zinc-100 dark:divide-zinc-800/70 bg-zinc-50/40 dark:bg-zinc-950/40">
            {limitRows.map((row) => (
              <div
                key={row.label}
                className="px-3 py-2 flex items-center justify-between text-xs"
              >
                <span className="text-zinc-600 dark:text-zinc-400 font-medium">
                  {row.label}
                </span>
                {row.value === null ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <InfinityIcon className="h-3.5 w-3.5" />
                    <span>Unlimited</span>
                  </span>
                ) : (
                  <span className="font-extrabold text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {row.value.toLocaleString("en-US")}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Feature Flags */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Feature Flags
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            {featureRows.map((feat) => (
              <div
                key={feat.key}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                  feat.enabled
                    ? "border-emerald-500/20 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300"
                    : "border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40 text-zinc-400 dark:text-zinc-500"
                }`}
              >
                <span>{feat.label}</span>
                {feat.enabled ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
          <span className="text-[11px] text-zinc-400 truncate">
            {updatedLabel ? `Updated: ${updatedLabel}` : `${plan.tier} tier`}
          </span>

          <button
            type="button"
            onClick={() => onEdit(plan)}
            className="h-8 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Plan</span>
          </button>
        </div>
      </div>
    </article>
  );
}
