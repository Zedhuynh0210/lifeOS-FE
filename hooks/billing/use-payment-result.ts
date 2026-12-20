"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { claimOrderCelebration } from "@/lib/payment-dedupe";
import {
  MY_SUBSCRIPTION_QUERY_KEY,
  PAYMENT_HISTORY_QUERY_KEY,
} from "@/hooks/queries/use-payment-query";
import { PROFILE_QUERY_KEY } from "@/hooks/queries/use-profile-query";
import { paymentService } from "@/services/payment";
import { subscriptionAlertStore } from "@/store/subscription-alert-store";
import type {
  MySubscriptionData,
  PaymentTransactionSummary,
} from "@/types/payment";

export type PaymentResultMode = "success" | "cancel";

export type PaymentResultPhase =
  | "verifying"
  | "paid"
  | "pending"
  | "cancelled"
  | "failed";

const AUTO_REDIRECT_SECONDS = 5;

export function usePaymentResult(mode: PaymentResultMode) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<PaymentResultPhase>("verifying");
  const [orderCode, setOrderCode] = useState<string>("");
  const [transaction, setTransaction] =
    useState<PaymentTransactionSummary | null>(null);
  const [subscription, setSubscription] = useState<MySubscriptionData | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(AUTO_REDIRECT_SECONDS);
  const [isRechecking, setIsRechecking] = useState(false);

  const hasProcessedRef = useRef(false);

  const invalidateBillingQueries = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: MY_SUBSCRIPTION_QUERY_KEY,
    });
    void queryClient.invalidateQueries({
      queryKey: PAYMENT_HISTORY_QUERY_KEY,
    });
    void queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
  }, [queryClient]);

  const verifyOrder = useCallback(
    async (code: string) => {
      try {
        const result = await paymentService.getPaymentStatus(code);
        setTransaction(result.transaction);
        setSubscription(result.subscription);

        if (result.subscription) {
          queryClient.setQueryData(
            MY_SUBSCRIPTION_QUERY_KEY,
            result.subscription
          );
        }
        invalidateBillingQueries();

        const txStatus = result.transaction?.status;
        if (
          txStatus === "PAID" ||
          txStatus === "SUCCESS" ||
          txStatus === "COMPLETED"
        ) {
          subscriptionAlertStore.clear();
          setPhase("paid");
          if (claimOrderCelebration(code)) {
            const tier =
              result.subscription?.tier ?? result.transaction?.tier ?? "PRO";
            const tierLabel =
              tier === "PRO" ? "Pro" : tier === "PLUS" ? "Plus" : tier;
            toast.success(`Successfully upgraded to ${tierLabel} plan!`);
          }
          return;
        }

        if (txStatus === "CANCELLED" || txStatus === "CANCELED") {
          setPhase("cancelled");
          return;
        }

        if (txStatus === "FAILED") {
          setPhase("failed");
          setErrorMessage("Your payment could not be completed.");
          return;
        }

        setPhase("pending");
      } catch (err: unknown) {
        setPhase("failed");
        setErrorMessage(
          getApiErrorMessage(err, "Could not verify payment status.")
        );
      }
    },
    [invalidateBillingQueries, queryClient]
  );

  useEffect(() => {
    if (typeof window === "undefined" || hasProcessedRef.current) return;
    hasProcessedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("orderCode")?.trim() ?? "";
    const statusParam = params.get("status")?.toLowerCase() ?? "";
    const cancelParam = params.get("cancel")?.toLowerCase() ?? "";
    const shouldCancel =
      mode === "cancel" ||
      cancelParam === "true" ||
      statusParam === "cancelled" ||
      statusParam === "canceled";

    const run = async () => {
      if (code) setOrderCode(code);

      if (shouldCancel) {
        if (code) {
          try {
            await paymentService.cancelPayment(code);
          } catch {
            // Order may already be cancelled or expired
          }
        }
        invalidateBillingQueries();
        setPhase("cancelled");
        return;
      }

      if (code) {
        await verifyOrder(code);
      } else {
        invalidateBillingQueries();
        setPhase("paid");
      }
    };

    void run();
  }, [invalidateBillingQueries, mode, verifyOrder]);

  const shouldAutoRedirect = phase === "paid" || phase === "cancelled";

  useEffect(() => {
    if (!shouldAutoRedirect) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [shouldAutoRedirect]);

  useEffect(() => {
    if (shouldAutoRedirect && countdown <= 0) {
      router.replace("/billing");
    }
  }, [countdown, router, shouldAutoRedirect]);

  const handleRecheck = useCallback(async () => {
    if (!orderCode || isRechecking) return;
    setIsRechecking(true);
    setErrorMessage(null);
    try {
      await verifyOrder(orderCode);
    } finally {
      setIsRechecking(false);
    }
  }, [isRechecking, orderCode, verifyOrder]);

  return {
    mode,
    phase,
    orderCode,
    transaction,
    subscription,
    errorMessage,
    countdown,
    isRechecking,
    shouldAutoRedirect,
    handleRecheck,
    goToBilling: () => router.replace("/billing"),
    goToDashboard: () => router.replace("/dashboard"),
  };
}

export type UsePaymentResultReturn = ReturnType<typeof usePaymentResult>;
