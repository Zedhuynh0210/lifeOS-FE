"use client";

import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/axios";
import type {
  AdminPlanConfig,
  UpdateAdminPlanBillingOptionPayload,
  UpdateAdminPlanPayload,
} from "@/types/admin-plans";
import type {
  PlanTierCode,
  SubscriptionFeatures,
  SubscriptionLimits,
} from "@/types/payment";

function buildInitialBillingOptions(
  plan: AdminPlanConfig
): UpdateAdminPlanBillingOptionPayload[] {
  if (plan.billingOptions.length > 0) {
    return plan.billingOptions.map((opt) => ({
      code: opt.planCode,
      name: opt.name,
      billingCycle: opt.cycle,
      price: opt.price,
      durationDays: opt.durationDays ?? (opt.cycle === "YEARLY" ? 365 : 30),
      discountPercent: opt.discountPercent ?? (opt.cycle === "YEARLY" ? 20 : 0),
      isActive: opt.isActive,
    }));
  }
  if (plan.tier === "FREE") return [];
  return [
    {
      code: `${plan.tier}_MONTHLY`,
      name: `LifeOS ${plan.name} (Monthly)`,
      billingCycle: "MONTHLY",
      price: plan.monthlyPrice,
      durationDays: 30,
      discountPercent: 0,
      isActive: true,
    },
    {
      code: `${plan.tier}_YEARLY`,
      name: `LifeOS ${plan.name} (Yearly)`,
      billingCycle: "YEARLY",
      price: plan.yearlyPrice,
      durationDays: 365,
      discountPercent: plan.yearlyDiscountPercent ?? 20,
      isActive: true,
    },
  ];
}

export function useEditAdminPlanForm(
  plan: AdminPlanConfig | null,
  isSaving: boolean,
  onClose: () => void,
  onSave: (
    tier: PlanTierCode,
    payload: UpdateAdminPlanPayload
  ) => Promise<void>
) {
  const [prevPlanId, setPrevPlanId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [limits, setLimits] = useState<SubscriptionLimits>({
    maxActiveHabits: null,
    maxNoteFolders: null,
    maxCategories: null,
    maxGroupChats: null,
    maxChatFilesPerMessage: null,
  });
  const [features, setFeatures] = useState<SubscriptionFeatures>({
    canCreateGroupChat: false,
    canHostMeeting: false,
    canUseAiTaskAnalysis: false,
    canUseFaceAttendance: false,
  });
  const [billingOptions, setBillingOptions] = useState<
    UpdateAdminPlanBillingOptionPayload[]
  >([]);
  const [error, setError] = useState<string | null>(null);

  const currentPlanId = plan ? `${plan.id}-${plan.updatedAt ?? ""}` : null;
  if (currentPlanId !== prevPlanId) {
    setPrevPlanId(currentPlanId);
    if (plan) {
      setName(plan.name);
      setDescription(plan.description);
      setIsActive(plan.isActive);
      setLimits({ ...plan.limits });
      setFeatures({ ...plan.features });
      setBillingOptions(buildInitialBillingOptions(plan));
      setError(null);
    }
  }

  useEffect(() => {
    if (!plan) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [plan, isSaving, onClose]);

  const toggleFeature = (key: keyof SubscriptionFeatures) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    if (!name.trim()) {
      setError("Plan name is required.");
      return;
    }
    const unpriced = billingOptions.find((opt) => !(opt.price > 0));
    if (unpriced) {
      setError(`Price for ${unpriced.name || unpriced.code} must be greater than 0.`);
      return;
    }
    setError(null);

    const payload: UpdateAdminPlanPayload = {
      name: name.trim(),
      description: description.trim(),
      isActive,
      limits,
      features,
      ...(billingOptions.length > 0 ? { billingOptions } : {}),
    };

    try {
      await onSave(plan.tier, payload);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update plan config."));
    }
  };

  return {
    name,
    setName,
    description,
    setDescription,
    isActive,
    setIsActive,
    limits,
    setLimits,
    features,
    toggleFeature,
    billingOptions,
    setBillingOptions,
    error,
    handleSubmit,
  };
}
