"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { claimOrderCelebration } from "@/lib/payment-dedupe";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import {
  MY_SUBSCRIPTION_QUERY_KEY,
  PAYMENT_HISTORY_QUERY_KEY,
} from "@/hooks/queries/use-payment-query";
import { PROFILE_QUERY_KEY } from "@/hooks/queries/use-profile-query";
import { normalizePlanTierCode } from "@/services/payment";
import { mapMySubscriptionResponse } from "@/services/subscription-mapper";
import { subscriptionAlertStore } from "@/store/subscription-alert-store";
import type {
  MySubscriptionData,
  PaymentSuccessSocketPayload,
  SubscriptionExpiredPayload,
  SubscriptionExpiringSoonPayload,
} from "@/types/payment";

export function usePaymentSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      subscriptionAlertStore.clear();
      return;
    }

    const socket = connectNotificationSocket(token);

    const handlePaymentSuccess = (payload?: PaymentSuccessSocketPayload) => {
      subscriptionAlertStore.clear();

      if (payload?.subscription) {
        const mapped = mapMySubscriptionResponse(payload.subscription);
        queryClient.setQueryData(MY_SUBSCRIPTION_QUERY_KEY, mapped);
      }

      void queryClient.invalidateQueries({
        queryKey: MY_SUBSCRIPTION_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: PAYMENT_HISTORY_QUERY_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });

      if (claimOrderCelebration(payload?.orderCode)) {
        const tier = normalizePlanTierCode(payload?.tier ?? payload?.planCode);
        const tierLabel = tier === "PRO" ? "Pro" : tier === "PLUS" ? "Plus" : tier;
        toast.success(`Successfully upgraded to ${tierLabel} plan!`, {
          description: "Your new limits and features are now active.",
        });
      }
    };

    const handleExpiringSoon = (payload?: SubscriptionExpiringSoonPayload) => {
      const tier = normalizePlanTierCode(payload?.tier ?? payload?.planCode);
      const days =
        typeof payload?.daysRemaining === "number"
          ? Math.max(0, Math.floor(payload.daysRemaining))
          : undefined;
      const fallbackMessage =
        days !== undefined
          ? `Your ${tier} plan will expire in ${days} day${days === 1 ? "" : "s"}. Renew now to keep all your features uninterrupted.`
          : `Your ${tier} plan is expiring soon. Renew now to avoid any interruption.`;

      subscriptionAlertStore.setExpiringSoon({
        kind: "EXPIRING_SOON",
        tier,
        planCode: payload?.planCode ?? null,
        daysRemaining: days,
        endDate: payload?.endDate ?? null,
        message: payload?.message?.trim() || fallbackMessage,
      });

      void queryClient.invalidateQueries({
        queryKey: MY_SUBSCRIPTION_QUERY_KEY,
      });
    };

    const handleExpired = (payload?: SubscriptionExpiredPayload) => {
      const previousTier = normalizePlanTierCode(
        payload?.previousTier ?? payload?.previousPlanCode
      );
      const nextTier = normalizePlanTierCode(payload?.currentTier ?? "FREE");

      queryClient.setQueryData<MySubscriptionData | undefined>(
        MY_SUBSCRIPTION_QUERY_KEY,
        (prev) =>
          prev
            ? {
                ...prev,
                tier: nextTier,
                planCode: null,
                status: "EXPIRED",
                endDate: payload?.expiredAt ?? prev.endDate,
              }
            : prev
      );

      void queryClient.invalidateQueries({
        queryKey: MY_SUBSCRIPTION_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: PAYMENT_HISTORY_QUERY_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });

      const fallbackMessage = `Your ${previousTier} plan has expired. Your account has been switched to the ${nextTier} plan.`;

      subscriptionAlertStore.setExpired({
        kind: "EXPIRED",
        tier: previousTier,
        planCode: payload?.previousPlanCode ?? null,
        expiredAt: payload?.expiredAt ?? null,
        message: payload?.message?.trim() || fallbackMessage,
      });
    };

    socket.on("payment:success", handlePaymentSuccess);
    socket.on("subscription:expiring_soon", handleExpiringSoon);
    socket.on("subscription:expired", handleExpired);

    return () => {
      socket.off("payment:success", handlePaymentSuccess);
      socket.off("subscription:expiring_soon", handleExpiringSoon);
      socket.off("subscription:expired", handleExpired);
    };
  }, [queryClient, pathname]);
}
