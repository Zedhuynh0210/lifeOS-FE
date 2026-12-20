import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MY_SUBSCRIPTION_QUERY_KEY,
  PAYMENT_PLANS_QUERY_KEY,
} from "@/hooks/queries/use-payment-query";
import { adminPlansService } from "@/services/admin-plans";
import type {
  AdminPlanConfig,
  UpdateAdminPlanPayload,
} from "@/types/admin-plans";
import type { PlanTierCode } from "@/types/payment";

export const ADMIN_PLANS_QUERY_KEY = ["admin", "plans"] as const;

export function useAdminPlansQuery(enabled = true) {
  return useQuery({
    queryKey: ADMIN_PLANS_QUERY_KEY,
    queryFn: () => adminPlansService.getAdminPlans(),
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useUpdateAdminPlanMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tier,
      payload,
    }: {
      tier: PlanTierCode;
      payload: UpdateAdminPlanPayload;
    }) => adminPlansService.updateAdminPlan(tier, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PLANS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PAYMENT_PLANS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: MY_SUBSCRIPTION_QUERY_KEY,
      });
    },
  });
}

export function useToggleAdminPlanMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tier,
      isActive,
    }: {
      tier: Exclude<PlanTierCode, "FREE">;
      isActive?: boolean;
    }) => adminPlansService.toggleAdminPlan(tier, isActive),
    onMutate: async ({ tier, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ADMIN_PLANS_QUERY_KEY });
      const previous = queryClient.getQueryData<AdminPlanConfig[]>(
        ADMIN_PLANS_QUERY_KEY
      );
      if (previous) {
        queryClient.setQueryData<AdminPlanConfig[]>(
          ADMIN_PLANS_QUERY_KEY,
          previous.map((plan) =>
            plan.tier === tier
              ? {
                  ...plan,
                  isActive:
                    typeof isActive === "boolean" ? isActive : !plan.isActive,
                }
              : plan
          )
        );
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ADMIN_PLANS_QUERY_KEY, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PLANS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PAYMENT_PLANS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: MY_SUBSCRIPTION_QUERY_KEY,
      });
    },
  });
}
