import type {
  PlanTierCode,
  SubscriptionFeatures,
  SubscriptionLimits,
} from "@/types/payment";

export interface AdminPlanBillingOption {
  planCode: string;
  name: string;
  cycle: "MONTHLY" | "YEARLY";
  price: number;
  originalPrice?: number;
  currency: string;
  durationDays?: number;
  discountPercent?: number;
  isActive: boolean;
}

export interface AdminPlanConfig {
  id: string;
  tier: PlanTierCode;
  name: string;
  description: string;
  isActive: boolean;
  badge?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  yearlyDiscountPercent?: number;
  currency: string;
  limits: SubscriptionLimits;
  features: SubscriptionFeatures;
  billingOptions: AdminPlanBillingOption[];
  updatedAt: string | null;
}

export interface UpdateAdminPlanBillingOptionPayload {
  code: string;
  name: string;
  billingCycle: "MONTHLY" | "YEARLY";
  price: number;
  durationDays: number;
  discountPercent: number;
  isActive: boolean;
}

export interface UpdateAdminPlanPayload {
  name: string;
  description: string;
  isActive: boolean;
  limits: SubscriptionLimits;
  features: SubscriptionFeatures;
  billingOptions?: UpdateAdminPlanBillingOptionPayload[];
}
