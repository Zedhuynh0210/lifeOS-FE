"use client";

import { useMySubscriptionQuery } from "@/hooks/queries/use-payment-query";
import { upgradeModalStore } from "@/store/upgrade-modal-store";

export function useAiTaskAccess(enabled = true) {
  const { data: subscription, isLoading } = useMySubscriptionQuery(enabled);
  const canUseAiTaskAnalysis = Boolean(
    subscription?.features.canUseAiTaskAnalysis
  );
  const currentTier = subscription?.tier ?? "FREE";

  const ensureAiTaskAccess = (): boolean => {
    if (canUseAiTaskAnalysis) return true;
    upgradeModalStore.open({
      code: "UPGRADE_REQUIRED",
      requiredTier: "PRO",
      currentTier,
      message:
        "AI Task Analysis is exclusive to the PRO plan. Upgrade to PRO to automatically analyze requirements, suggest subtasks, and estimate effort.",
    });
    return false;
  };

  return {
    canUseAiTaskAnalysis,
    currentTier,
    isLoadingSubscription: isLoading,
    ensureAiTaskAccess,
  };
}
