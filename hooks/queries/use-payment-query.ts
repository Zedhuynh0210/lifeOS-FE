import { useQuery } from "@tanstack/react-query";
import { paymentService } from "@/services/payment";

export const PAYMENT_PLANS_QUERY_KEY = ["payments", "plans"] as const;
export const MY_SUBSCRIPTION_QUERY_KEY = ["payments", "my-subscription"] as const;
export const PAYMENT_HISTORY_QUERY_KEY = ["payments", "history"] as const;

export function usePaymentPlansQuery() {
  return useQuery({
    queryKey: PAYMENT_PLANS_QUERY_KEY,
    queryFn: () => paymentService.getPlans(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useMySubscriptionQuery(enabled: boolean) {
  return useQuery({
    queryKey: MY_SUBSCRIPTION_QUERY_KEY,
    queryFn: () => paymentService.getMySubscription(),
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function usePaymentHistoryQuery(
  page: number,
  limit: number,
  enabled: boolean
) {
  return useQuery({
    queryKey: [...PAYMENT_HISTORY_QUERY_KEY, page, limit] as const,
    queryFn: () => paymentService.getPaymentHistory(page, limit),
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}
