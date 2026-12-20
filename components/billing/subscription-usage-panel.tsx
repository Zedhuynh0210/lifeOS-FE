"use client";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Crown,
  Flame,
  Folder,
  Layers,
  Lock,
  Paperclip,
  RefreshCw,
  Sparkles,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";
import UsageMetricCard, {
  type UsageMetricCardProps,
} from "@/components/billing/usage-metric-card";
import { formatVnDate } from "@/lib/date";
import { FEATURE_FLAG_LABELS } from "@/services/subscription-mapper";
import type {
  MySubscriptionData,
  PlanTierCode,
  SubscriptionFeatures,
} from "@/types/payment";

interface SubscriptionUsagePanelProps {
  subscription: MySubscriptionData | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const TIER_STYLES: Record<
  PlanTierCode,
  { badge: string; iconBg: string; label: string; Icon: LucideIcon }
> = {
  FREE: {
    badge:
      "bg-zinc-500/12 text-zinc-700 dark:text-zinc-300 border-zinc-300/70 dark:border-zinc-700",
    iconBg: "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
    label: "Free Plan",
    Icon: Layers,
  },
  PLUS: {
    badge:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
    iconBg: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
    label: "Plus Plan",
    Icon: Sparkles,
  },
  PRO: {
    badge:
      "bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30",
    iconBg: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    label: "Pro Plan",
    Icon: Crown,
  },
};

function formatPlanCodeLabel(planCode: string | null): string | null {
  if (!planCode) return null;
  return planCode
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" · ");
}

export default function SubscriptionUsagePanel({
  subscription,
  isLoading,
  isError,
  onRetry,
}: SubscriptionUsagePanelProps) {
  if (isLoading) {
    return (
      <section
        aria-label="Loading subscription usage"
        className="mt-10 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 bg-white/85 dark:bg-zinc-900/75 p-6 sm:p-7 animate-pulse space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-4 w-36 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-52 rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
          </div>
          <div className="h-7 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-zinc-100 dark:bg-zinc-800/60"
            />
          ))}
        </div>
      </section>
    );
  }

  if (isError || !subscription) {
    return (
      <section className="mt-10 rounded-3xl border border-red-500/25 bg-white dark:bg-zinc-900/85 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-red-500/12 text-red-500 flex items-center justify-center shrink-0">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Could not load your current subscription & usage
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              You can still browse plans below or retry fetching your quotas.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </button>
      </section>
    );
  }

  const tierStyle = TIER_STYLES[subscription.tier];
  const TierIcon = tierStyle.Icon;
  const planCodeLabel = formatPlanCodeLabel(subscription.planCode);
  const isActiveStatus = subscription.status === "ACTIVE";
  const startLabel = subscription.startDate
    ? formatVnDate(subscription.startDate)
    : null;
  const endLabel = subscription.endDate
    ? formatVnDate(subscription.endDate)
    : null;

  const usageMetrics: Array<UsageMetricCardProps & { key: string }> = [
    {
      key: "activeHabits",
      label: "Habits",
      used: subscription.usage.activeHabits,
      limit: subscription.limits.maxActiveHabits,
      icon: Flame,
      iconTint: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
    },
    {
      key: "noteFolders",
      label: "Note Folders",
      used: subscription.usage.noteFolders,
      limit: subscription.limits.maxNoteFolders,
      icon: Folder,
      iconTint: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
    },
    {
      key: "categories",
      label: "Categories",
      used: subscription.usage.categories,
      limit: subscription.limits.maxCategories,
      icon: Tag,
      iconTint: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    },
    {
      key: "groupChatsCreated",
      label: "Group Chats",
      used: subscription.usage.groupChatsCreated,
      limit: subscription.limits.maxGroupChats,
      icon: Users,
      iconTint: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    },
  ];

  const featureEntries = (
    Object.keys(FEATURE_FLAG_LABELS) as Array<keyof SubscriptionFeatures>
  ).map((key) => ({
    key,
    label: FEATURE_FLAG_LABELS[key],
    enabled: subscription.features[key],
  }));

  return (
    <section
      aria-label="Current subscription and usage"
      className="mt-10 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/85 shadow-sm p-6 sm:p-7 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${tierStyle.iconBg}`}
          >
            <TierIcon className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-extrabold text-zinc-950 dark:text-white tracking-tight">
                {tierStyle.label}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${tierStyle.badge}`}
              >
                {planCodeLabel || subscription.tier}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  isActiveStatus
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                }`}
              >
                {subscription.status}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              {startLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Started: {startLabel}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                <span>
                  {endLabel ? `Expires: ${endLabel}` : "No expiration"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5 text-zinc-400" />
                <span>
                  Chat uploads:{" "}
                  <strong className="text-zinc-700 dark:text-zinc-200 font-semibold">
                    {subscription.limits.maxChatFilesPerMessage === null
                      ? "Unlimited / msg"
                      : `${subscription.limits.maxChatFilesPerMessage} files / msg`}
                  </strong>
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {usageMetrics.map(({ key, ...metric }) => (
          <UsageMetricCard key={key} {...metric} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {featureEntries.map((feat) => (
          <span
            key={feat.key}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              feat.enabled
                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500"
            }`}
          >
            {feat.enabled ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            ) : (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{feat.label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
