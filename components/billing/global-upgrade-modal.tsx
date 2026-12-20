"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Crown, Lock, Sparkles, X } from "lucide-react";
import { useUpgradeModalStore } from "@/hooks/use-upgrade-modal-store";
import { upgradeModalStore } from "@/store/upgrade-modal-store";

export default function GlobalUpgradeModal() {
  const router = useRouter();
  const { prompt } = useUpgradeModalStore();

  useEffect(() => {
    if (!prompt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") upgradeModalStore.close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [prompt]);

  if (!prompt) return null;

  const isLimitReached = prompt.code === "PLAN_LIMIT_REACHED";

  const handleViewPlans = () => {
    upgradeModalStore.close();
    router.push("/billing");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-upgrade-modal-title"
      onClick={() => upgradeModalStore.close()}
      className="fixed inset-0 z-[130] flex items-center justify-center bg-zinc-950/70 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden p-6 sm:p-7"
      >
        <div
          className={`absolute top-0 left-0 right-0 h-1 ${
            isLimitReached
              ? "bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-500"
              : "bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
          }`}
        />

        <button
          type="button"
          onClick={() => upgradeModalStore.close()}
          aria-label="Close upgrade modal"
          className="absolute top-4 right-4 h-8 w-8 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-sm ${
              isLimitReached
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : "bg-violet-500/15 text-violet-600 dark:text-violet-400"
            }`}
          >
            {isLimitReached ? (
              <Crown className="h-7 w-7" />
            ) : (
              <Lock className="h-7 w-7" />
            )}
          </div>

          <span
            className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
              isLimitReached
                ? "bg-amber-500/12 text-amber-700 dark:text-amber-300"
                : "bg-violet-500/12 text-violet-700 dark:text-violet-300"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>
              {isLimitReached ? "Plan Limit Reached" : "Upgrade Required"}
            </span>
          </span>

          <h2
            id="global-upgrade-modal-title"
            className="mt-3 text-lg font-extrabold text-zinc-950 dark:text-white tracking-tight"
          >
            {isLimitReached
              ? "Unlock higher limits with Plus or Pro"
              : "Upgrade your plan to unlock this feature"}
          </h2>

          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {prompt.message}
          </p>

          {(prompt.requiredTier ||
            (typeof prompt.currentUsage === "number" &&
              typeof prompt.limit === "number")) && (
            <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
              {typeof prompt.currentUsage === "number" &&
                typeof prompt.limit === "number" && (
                  <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 tabular-nums">
                    Usage: {prompt.currentUsage} / {prompt.limit}
                  </span>
                )}
              {prompt.requiredTier && (
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                  Recommended: {prompt.requiredTier}
                </span>
              )}
            </div>
          )}

          <div className="mt-6 w-full flex flex-col-reverse sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={() => upgradeModalStore.close()}
              className="w-full sm:w-auto sm:flex-1 h-11 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Maybe Later
            </button>
            <button
              type="button"
              onClick={handleViewPlans}
              className="w-full sm:w-auto sm:flex-[1.5] h-11 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/25 inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Crown className="h-4 w-4" />
              <span>View Upgrade Plans</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
