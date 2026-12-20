import apiClient from "@/lib/axios";
import { normalizePlanTierCode, toRecord } from "@/services/payment-mappers";
import type {
  AdminPlanBillingOption,
  AdminPlanConfig,
  UpdateAdminPlanPayload,
} from "@/types/admin-plans";
import type {
  PlanTierCode,
  SubscriptionFeatures,
  SubscriptionLimits,
} from "@/types/payment";

interface RawEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const TIER_ORDER: PlanTierCode[] = ["FREE", "PLUS", "PRO"];

function toNum(val: unknown): number | undefined {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function toNullableLimit(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "number" && Number.isFinite(val)) {
    return val < 0 ? null : val;
  }
  if (typeof val === "string") {
    const lower = val.trim().toLowerCase();
    if (!lower || lower === "unlimited" || lower === "null") return null;
    const parsed = Number(lower);
    if (Number.isFinite(parsed)) return parsed < 0 ? null : parsed;
  }
  return null;
}

function mapBillingOption(
  raw: unknown,
  fallbackTier: PlanTierCode,
  fallbackKey?: string
): AdminPlanBillingOption | null {
  const rec = toRecord(raw);
  if (!rec) return null;

  const planCode =
    (typeof rec.planCode === "string" && rec.planCode.trim()) ||
    (typeof rec.code === "string" && rec.code.trim()) ||
    (fallbackKey ?? "");
  const cycleRaw = String(
    rec.cycle ?? rec.billingCycle ?? rec.interval ?? fallbackKey ?? planCode
  ).toUpperCase();
  const cycle: "MONTHLY" | "YEARLY" = cycleRaw.includes("YEAR")
    ? "YEARLY"
    : "MONTHLY";

  const resolvedCode = planCode || `${fallbackTier}_${cycle}`;
  const defaultName = `LifeOS ${fallbackTier === "PRO" ? "Pro" : fallbackTier === "PLUS" ? "Plus" : "Free"} (${cycle === "YEARLY" ? "Yearly" : "Monthly"})`;

  return {
    planCode: resolvedCode,
    name:
      (typeof rec.name === "string" && rec.name.trim()) || defaultName,
    cycle,
    price: toNum(rec.price ?? rec.amount ?? rec.priceVnd) ?? 0,
    originalPrice: toNum(rec.originalPrice ?? rec.compareAtPrice),
    currency: typeof rec.currency === "string" ? rec.currency : "VND",
    durationDays: toNum(rec.durationDays ?? rec.days),
    discountPercent: toNum(rec.discountPercent ?? rec.savingsPercent),
    isActive: rec.isActive === undefined ? true : Boolean(rec.isActive),
  };
}

function parseOptions(
  rawOptions: unknown,
  tier: PlanTierCode,
  allBillingPlans: Array<AdminPlanBillingOption & { tier: PlanTierCode }>
): AdminPlanBillingOption[] {
  const list: AdminPlanBillingOption[] = [];

  if (Array.isArray(rawOptions)) {
    rawOptions.forEach((opt) => {
      const mapped = mapBillingOption(opt, tier);
      if (mapped) list.push(mapped);
    });
  } else {
    const rec = toRecord(rawOptions);
    if (rec) {
      Object.entries(rec).forEach(([key, val]) => {
        const mapped = mapBillingOption(val, tier, key);
        if (mapped) list.push(mapped);
      });
    }
  }

  for (const bp of allBillingPlans) {
    if (bp.tier !== tier) continue;
    if (!list.some((item) => item.cycle === bp.cycle)) {
      list.push({
        planCode: bp.planCode,
        name: bp.name,
        cycle: bp.cycle,
        price: bp.price,
        originalPrice: bp.originalPrice,
        currency: bp.currency,
        durationDays: bp.durationDays,
        discountPercent: bp.discountPercent,
        isActive: bp.isActive,
      });
    }
  }

  return list;
}

function mapAdminPlan(
  raw: unknown,
  allBillingPlans: Array<AdminPlanBillingOption & { tier: PlanTierCode }>,
  fallbackKey?: string
): AdminPlanConfig | null {
  const rec = toRecord(raw);
  if (!rec) return null;

  const tier = normalizePlanTierCode(
    rec.tier ?? rec.code ?? rec.name ?? fallbackKey
  );
  const rawLimits = toRecord(rec.limits) ?? {};
  const rawFeatures = toRecord(rec.features) ?? {};
  const billingOptions = parseOptions(
    rec.billingOptions ?? rec.plans,
    tier,
    allBillingPlans
  );

  const monthlyOpt = billingOptions.find((o) => o.cycle === "MONTHLY");
  const yearlyOpt = billingOptions.find((o) => o.cycle === "YEARLY");

  const monthlyPrice =
    toNum(rec.monthlyPrice ?? rec.priceMonthly ?? rec.price) ??
    monthlyOpt?.price ??
    0;
  const yearlyPrice =
    toNum(rec.yearlyPrice ?? rec.priceYearly) ?? yearlyOpt?.price ?? 0;

  const limits: SubscriptionLimits = {
    maxActiveHabits: toNullableLimit(rawLimits.maxActiveHabits),
    maxNoteFolders: toNullableLimit(rawLimits.maxNoteFolders),
    maxCategories: toNullableLimit(rawLimits.maxCategories),
    maxGroupChats: toNullableLimit(rawLimits.maxGroupChats),
    maxChatFilesPerMessage: toNullableLimit(rawLimits.maxChatFilesPerMessage),
  };

  const features: SubscriptionFeatures = {
    canCreateGroupChat: Boolean(rawFeatures.canCreateGroupChat),
    canHostMeeting: Boolean(rawFeatures.canHostMeeting),
    canUseAiTaskAnalysis: Boolean(rawFeatures.canUseAiTaskAnalysis),
    canUseFaceAttendance: Boolean(rawFeatures.canUseFaceAttendance),
  };

  const id =
    (typeof rec._id === "string" && rec._id) ||
    (typeof rec.id === "string" && rec.id) ||
    tier;

  return {
    id,
    tier,
    name:
      (typeof rec.name === "string" && rec.name.trim()) ||
      (tier === "PRO" ? "Pro" : tier === "PLUS" ? "Plus" : "Free"),
    description:
      typeof rec.description === "string" ? rec.description.trim() : "",
    isActive: rec.isActive === undefined ? true : Boolean(rec.isActive),
    badge: typeof rec.badge === "string" ? rec.badge.trim() : undefined,
    monthlyPrice,
    yearlyPrice,
    yearlyDiscountPercent:
      toNum(rec.yearlyDiscountPercent ?? rec.discountPercent) ??
      yearlyOpt?.discountPercent,
    currency:
      (typeof rec.currency === "string" && rec.currency) ||
      monthlyOpt?.currency ||
      yearlyOpt?.currency ||
      "VND",
    limits,
    features,
    billingOptions,
    updatedAt: typeof rec.updatedAt === "string" ? rec.updatedAt : null,
  };
}

function parseAdminBillingPlans(
  raw: unknown
): Array<AdminPlanBillingOption & { tier: PlanTierCode }> {
  const entries: Array<[string | undefined, unknown]> = Array.isArray(raw)
    ? raw.map((item) => [undefined, item])
    : toRecord(raw)
      ? Object.entries(toRecord(raw)!)
      : [];

  const result: Array<AdminPlanBillingOption & { tier: PlanTierCode }> = [];
  for (const [key, item] of entries) {
    const rec = toRecord(item);
    if (!rec) continue;
    const tier = normalizePlanTierCode(
      rec.tier ?? rec.planTier ?? rec.planCode ?? rec.code ?? key
    );
    const opt = mapBillingOption(rec, tier, key);
    if (opt) result.push({ ...opt, tier });
  }
  return result;
}

export const adminPlansService = {
  async getAdminPlans(): Promise<AdminPlanConfig[]> {
    const response = await apiClient.get<RawEnvelope<unknown>>(
      "payments/admin/plans"
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to load admin plans");
    }

    const rawData = payload?.data ?? payload;
    const dataRec = toRecord(rawData);
    const allBillingPlans = parseAdminBillingPlans(dataRec?.billingPlans);
    const rawTiers = Array.isArray(rawData)
      ? rawData
      : dataRec?.tiers ?? dataRec?.plans ?? rawData;

    let plans: AdminPlanConfig[] = [];
    if (Array.isArray(rawTiers)) {
      plans = rawTiers
        .map((item) => mapAdminPlan(item, allBillingPlans))
        .filter((item): item is AdminPlanConfig => Boolean(item));
    } else {
      const tiersRec = toRecord(rawTiers);
      if (tiersRec) {
        plans = Object.entries(tiersRec)
          .map(([key, val]) => mapAdminPlan(val, allBillingPlans, key))
          .filter((item): item is AdminPlanConfig => Boolean(item));
      }
    }

    return plans.sort(
      (a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)
    );
  },

  async updateAdminPlan(
    tier: PlanTierCode,
    body: UpdateAdminPlanPayload
  ): Promise<AdminPlanConfig | null> {
    const response = await apiClient.put<RawEnvelope<unknown>>(
      `payments/admin/plans/${encodeURIComponent(tier)}`,
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to update plan configuration");
    }

    const raw = payload?.data ?? payload;
    return mapAdminPlan(raw, [], tier);
  },

  async toggleAdminPlan(
    tier: Exclude<PlanTierCode, "FREE">,
    isActive?: boolean
  ): Promise<AdminPlanConfig | null> {
    const body = typeof isActive === "boolean" ? { isActive } : {};
    const response = await apiClient.patch<RawEnvelope<unknown>>(
      `payments/admin/plans/${encodeURIComponent(tier)}/toggle`,
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to toggle plan visibility");
    }

    const raw = payload?.data ?? payload;
    return mapAdminPlan(raw, [], tier);
  },
};
