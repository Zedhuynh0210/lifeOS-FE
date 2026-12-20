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
import type { PaymentSuccessSocketPayload } from "@/types/payment";

export function usePaymentSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socket = connectNotificationSocket(token);

    const handlePaymentSuccess = (payload?: PaymentSuccessSocketPayload) => {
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

    socket.on("payment:success", handlePaymentSuccess);
    return () => {
      socket.off("payment:success", handlePaymentSuccess);
    };
  }, [queryClient, pathname]);
}
