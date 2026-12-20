"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import {
  useMySubscriptionQuery,
  usePaymentHistoryQuery,
  usePaymentPlansQuery,
} from "@/hooks/queries/use-payment-query";
import { normalizePlanTierCode, paymentService } from "@/services/payment";
import type { UserProfile } from "@/types/auth";
import type {
  BillingCycle,
  BillingPlanCode,
  PlanTierCode,
} from "@/types/payment";

const FALLBACK_APP_ORIGIN = "https://lifeos-personaldashboard.vercel.app";

function resolveFallbackUserTier(user: UserProfile | null): PlanTierCode | null {
  if (!user) return null;
  const rawTier =
    user.subscription?.tier ??
    user.subscription?.plan ??
    user.planTier ??
    user.tier ??
    user.plan ??
    user.currentPlan ??
    "FREE";
  return normalizePlanTierCode(rawTier);
}

export function usePricing() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: profileData } = useProfileQuery();
  const currentUser = profileData ?? user;
  const isAuthenticated = Boolean(currentUser);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>("MONTHLY");
  const [historyPage, setHistoryPage] = useState(1);
  const [checkingOutPlanCode, setCheckingOutPlanCode] =
    useState<BillingPlanCode | null>(null);
  const handledReturnKeyRef = useRef<string | null>(null);

  const { data, isLoading, isError, error, refetch } = usePaymentPlansQuery();

  const {
    data: subscription = null,
    isLoading: isLoadingSubscription,
    isError: isSubscriptionError,
    refetch: refetchSubscription,
  } = useMySubscriptionQuery(isAuthenticated);

  const {
    data: historyData,
    isLoading: isLoadingHistory,
    isFetching: isFetchingHistory,
    isError: isHistoryError,
    refetch: refetchHistory,
  } = usePaymentHistoryQuery(historyPage, 20, isAuthenticated);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status")?.toLowerCase() ?? "";
    const cancelParam = params.get("cancel")?.toLowerCase() ?? "";
    const orderCode = params.get("orderCode")?.trim() ?? "";

    const isCancelled =
      status === "cancelled" || status === "canceled" || cancelParam === "true";
    const isSuccess = status === "success" || status === "paid";

    if (!isCancelled && !isSuccess) return;

    const dedupeKey = `${status}|${cancelParam}|${orderCode}`;
    if (handledReturnKeyRef.current === dedupeKey) return;
    handledReturnKeyRef.current = dedupeKey;

    const targetPath = isCancelled ? "/billing/cancel" : "/billing/success";
    const nextSearch = orderCode
      ? `?orderCode=${encodeURIComponent(orderCode)}`
      : "";
    router.replace(`${targetPath}${nextSearch}`);
  }, [router]);

  const currentTier = isAuthenticated
    ? (subscription?.tier ?? resolveFallbackUserTier(currentUser))
    : null;
  const currentPlanCode =
    subscription?.planCode ?? currentUser?.subscription?.planCode ?? null;

  const handleSelectPlan = async (
    tierCode: PlanTierCode,
    planCode?: BillingPlanCode
  ) => {
    if (!isAuthenticated) {
      if (tierCode === "FREE") {
        router.push("/register");
        return;
      }
      const nextUrl = planCode
        ? `/billing?plan=${encodeURIComponent(planCode)}`
        : "/billing";
      router.push(`/login?redirect=${encodeURIComponent(nextUrl)}`);
      return;
    }

    if (currentTier === tierCode || !planCode || checkingOutPlanCode) return;

    setCheckingOutPlanCode(planCode);
    try {
      const origin =
        typeof window !== "undefined" && window.location.origin
          ? window.location.origin
          : FALLBACK_APP_ORIGIN;

      const checkout = await paymentService.createCheckout({
        planCode,
        returnUrl: `${origin}/billing/success`,
        cancelUrl: `${origin}/billing/cancel`,
      });

      window.location.href = checkout.checkoutUrl;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to start PayOS checkout."));
      setCheckingOutPlanCode(null);
    }
  };

  const handleBack = () => {
    router.push(isAuthenticated ? "/dashboard" : "/");
  };

  return {
    tiers: data?.tiers ?? [],
    billingPlans: data?.billingPlans ?? [],
    yearlyDiscountPercent: data?.yearlyDiscountPercent ?? 20,
    billingCycle,
    setBillingCycle,
    subscription,
    isLoadingSubscription,
    isSubscriptionError,
    refetchSubscription,
    historyItems: historyData?.items ?? [],
    historyPagination: historyData?.pagination ?? {
      total: 0,
      page: historyPage,
      limit: 20,
      pages: 1,
    },
    historyPage,
    setHistoryPage,
    isLoadingHistory,
    isFetchingHistory,
    isHistoryError,
    refetchHistory,
    currentTier,
    currentPlanCode,
    isAuthenticated,
    checkingOutPlanCode,
    isLoading,
    isError,
    errorMessage:
      error instanceof Error ? error.message : "Failed to load pricing plans.",
    refetch,
    handleSelectPlan,
    handleBack,
  };
}

export type UsePricingReturn = ReturnType<typeof usePricing>;
