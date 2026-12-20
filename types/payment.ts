export type PlanTierCode = "FREE" | "PLUS" | "PRO";

export type BillingCycle = "MONTHLY" | "YEARLY";

export type BillingPlanCode =
  | "PLUS_MONTHLY"
  | "PLUS_YEARLY"
  | "PRO_MONTHLY"
  | "PRO_YEARLY"
  | string;

export interface BillingPlanItem {
  planCode: BillingPlanCode;
  tier: PlanTierCode;
  cycle: BillingCycle;
  name: string;
  price: number;
  originalPrice?: number;
  monthlyEquivalent?: number;
  currency: string;
  discountPercent?: number;
  durationDays?: number;
}

export interface PlanLimitDisplay {
  key: string;
  label: string;
  value: string;
}

export interface PlanTierItem {
  code: PlanTierCode;
  name: string;
  description: string;
  badge?: string;
  highlighted: boolean;
  limits: PlanLimitDisplay[];
  features: string[];
  monthlyPlan: BillingPlanItem | null;
  yearlyPlan: BillingPlanItem | null;
}

export interface PaymentPlansData {
  tiers: PlanTierItem[];
  billingPlans: BillingPlanItem[];
  yearlyDiscountPercent: number;
}

export interface SubscriptionLimits {
  maxActiveHabits: number | null;
  maxNoteFolders: number | null;
  maxCategories: number | null;
  maxGroupChats: number | null;
  maxChatFilesPerMessage: number | null;
}

export interface SubscriptionFeatures {
  canCreateGroupChat: boolean;
  canHostMeeting: boolean;
  canUseAiTaskAnalysis: boolean;
  canUseFaceAttendance: boolean;
}

export interface SubscriptionUsage {
  activeHabits: number;
  noteFolders: number;
  categories: number;
  groupChatsCreated: number;
}

export interface MySubscriptionData {
  tier: PlanTierCode;
  planCode: BillingPlanCode | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  limits: SubscriptionLimits;
  features: SubscriptionFeatures;
  usage: SubscriptionUsage;
}

export interface CheckoutPaymentPayload {
  planCode: BillingPlanCode;
  returnUrl: string;
  cancelUrl: string;
}

export interface CheckoutPaymentResult {
  orderCode: string | number;
  amount: number;
  provider: string;
  checkoutUrl: string;
  qrCode?: string;
  accountNumber?: string;
  accountName?: string;
  bin?: string;
}

export interface PaymentTransactionSummary {
  id?: string;
  orderCode: string | number;
  planCode: BillingPlanCode | null;
  tier: PlanTierCode;
  amount: number;
  currency?: string;
  status: string;
  provider?: string;
  paidAt?: string | null;
  createdAt?: string | null;
}

export interface PaymentHistoryPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface PaymentHistoryPageResult {
  items: PaymentTransactionSummary[];
  pagination: PaymentHistoryPagination;
}

export interface PaymentStatusResult {
  transaction: PaymentTransactionSummary | null;
  subscription: MySubscriptionData | null;
}

export interface PaymentSuccessSocketPayload {
  orderCode?: string | number;
  planCode?: string;
  tier?: string;
  amount?: number;
  subscription?: unknown;
}

export interface SubscriptionExpiringSoonPayload {
  event?: string;
  tier?: PlanTierCode | string;
  planCode?: string | null;
  endDate?: string | null;
  daysRemaining?: number;
  message?: string;
}

export interface SubscriptionExpiredPayload {
  event?: string;
  previousTier?: PlanTierCode | string;
  previousPlanCode?: string | null;
  currentTier?: PlanTierCode | string;
  expiredAt?: string | null;
  message?: string;
}

export interface SubscriptionAlertState {
  kind: "EXPIRING_SOON" | "EXPIRED";
  tier: PlanTierCode;
  planCode?: string | null;
  daysRemaining?: number;
  endDate?: string | null;
  expiredAt?: string | null;
  message: string;
}
