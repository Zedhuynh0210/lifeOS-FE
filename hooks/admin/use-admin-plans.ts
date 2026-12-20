"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { isAdminRole } from "@/lib/auth-role";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import {
  useAdminPlansQuery,
  useToggleAdminPlanMutation,
  useUpdateAdminPlanMutation,
} from "@/hooks/queries/use-admin-plans-query";
import type {
  AdminPlanConfig,
  UpdateAdminPlanPayload,
} from "@/types/admin-plans";
import type { PlanTierCode } from "@/types/payment";

export function useAdminPlans() {
  const { data: profile } = useProfileQuery();
  const isAdmin = Boolean(profile && isAdminRole(profile.role));
  const [editingPlan, setEditingPlan] = useState<AdminPlanConfig | null>(null);
  const [togglingTier, setTogglingTier] = useState<PlanTierCode | null>(null);

  const {
    data: plans = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useAdminPlansQuery(isAdmin);

  const updateMutation = useUpdateAdminPlanMutation();
  const toggleMutation = useToggleAdminPlanMutation();

  const stats = useMemo(() => {
    const total = plans.length;
    const active = plans.filter((p) => p.isActive).length;
    const hidden = total - active;
    return { total, active, hidden };
  }, [plans]);

  const openEditPlan = (plan: AdminPlanConfig) => {
    setEditingPlan(plan);
  };

  const closeEditPlan = () => {
    if (!updateMutation.isPending) {
      setEditingPlan(null);
    }
  };

  const handleSavePlan = async (
    tier: PlanTierCode,
    payload: UpdateAdminPlanPayload
  ) => {
    try {
      await updateMutation.mutateAsync({ tier, payload });
      setEditingPlan(null);
      toast.success(`Updated ${tier} plan configuration`, {
        description: "New prices, limits, and permissions are now live.",
      });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to save plan changes"));
      throw err;
    }
  };

  const handleTogglePlan = async (plan: AdminPlanConfig) => {
    if (plan.tier === "FREE" || togglingTier) return;
    const nextActive = !plan.isActive;
    setTogglingTier(plan.tier);
    try {
      await toggleMutation.mutateAsync({
        tier: plan.tier,
        isActive: nextActive,
      });
      toast.success(
        nextActive
          ? `${plan.tier} plan is now active`
          : `${plan.tier} plan has been hidden`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to toggle plan status"));
    } finally {
      setTogglingTier(null);
    }
  };

  return {
    plans,
    stats,
    editingPlan,
    openEditPlan,
    closeEditPlan,
    isSavingPlan: updateMutation.isPending,
    handleSavePlan,
    togglingTier,
    handleTogglePlan,
    isLoading,
    isFetching,
    isError,
    errorMessage:
      error instanceof Error
        ? error.message
        : "Failed to load subscription plans.",
    refetch,
  };
}

export type UseAdminPlansReturn = ReturnType<typeof useAdminPlans>;
