import { normalizePlanTierCode, toRecord } from "@/services/payment-mappers";
import type {
  MySubscriptionData,
  PaymentHistoryPageResult,
  PaymentTransactionSummary,
  SubscriptionFeatures,
  SubscriptionLimits,
  SubscriptionUsage,
} from "@/types/payment";

export const FEATURE_FLAG_LABELS: Record<keyof SubscriptionFeatures, string> = {
  canCreateGroupChat: "Create Group Chats",
  canHostMeeting: "Host Voice & Video Calls",
  canUseAiTaskAnalysis: "AI Task Analysis",
  canUseFaceAttendance: "Face Attendance",
};

function toNullableLimit(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "number" && Number.isFinite(val)) {
    return val < 0 ? null : val;
  }
  if (typeof val === "string") {
    const trimmed = val.trim().toLowerCase();
    if (!trimmed || trimmed === "unlimited" || trimmed === "null") return null;
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) return parsed < 0 ? null : parsed;
  }
  return null;
}

function toCount(val: unknown): number {
  if (typeof val === "number" && Number.isFinite(val)) {
    return Math.max(0, Math.floor(val));
  }
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return Math.max(0, Math.floor(parsed));
  }
  return 0;
}

function toOptionalIso(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  return val.trim();
}

export function mapMySubscriptionResponse(rawData: unknown): MySubscriptionData {
  const data = toRecord(rawData) ?? {};
  const sub = toRecord(data.subscription) ?? data;
  const rawLimits = toRecord(data.limits ?? sub.limits) ?? {};
  const rawFeatures = toRecord(data.features ?? sub.features) ?? {};
  const rawUsage = toRecord(data.usage ?? sub.usage) ?? {};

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

  const usage: SubscriptionUsage = {
    activeHabits: toCount(rawUsage.activeHabits),
    noteFolders: toCount(rawUsage.noteFolders),
    categories: toCount(rawUsage.categories),
    groupChatsCreated: toCount(rawUsage.groupChatsCreated),
  };

  const rawPlanCode = sub.planCode ?? data.planCode;
  const planCode =
    typeof rawPlanCode === "string" && rawPlanCode.trim()
      ? rawPlanCode.trim()
      : null;

  const rawStatus = sub.status ?? data.status;
  const status =
    typeof rawStatus === "string" && rawStatus.trim()
      ? rawStatus.trim().toUpperCase()
      : "ACTIVE";

  return {
    tier: normalizePlanTierCode(sub.tier ?? data.tier ?? planCode),
    planCode,
    status,
    startDate: toOptionalIso(sub.startDate ?? data.startDate),
    endDate: toOptionalIso(
      sub.endDate ?? data.endDate ?? sub.expiresAt ?? data.expiresAt
    ),
    limits,
    features,
    usage,
  };
}

export function mapPaymentTransaction(
  raw: unknown,
  fallbackOrderCode?: string | number
): PaymentTransactionSummary | null {
  const rec = toRecord(raw);
  if (!rec) return null;

  const orderCode =
    typeof rec.orderCode === "number" || typeof rec.orderCode === "string"
      ? rec.orderCode
      : (fallbackOrderCode ?? "");

  const planCode =
    typeof rec.planCode === "string" && rec.planCode.trim()
      ? rec.planCode.trim()
      : null;

  const rawStatus =
    typeof rec.status === "string" && rec.status.trim()
      ? rec.status.trim().toUpperCase()
      : "PENDING";

  return {
    id:
      typeof rec._id === "string"
        ? rec._id
        : typeof rec.id === "string"
          ? rec.id
          : String(orderCode || ""),
    orderCode,
    planCode,
    tier: normalizePlanTierCode(rec.tier ?? planCode),
    amount:
      typeof rec.amount === "number" ? rec.amount : Number(rec.amount ?? 0),
    currency: typeof rec.currency === "string" ? rec.currency : "VND",
    status: rawStatus,
    provider: typeof rec.provider === "string" ? rec.provider : undefined,
    paidAt: toOptionalIso(rec.paidAt),
    createdAt: toOptionalIso(rec.createdAt),
  };
}

export function mapPaymentHistoryResponse(
  rawEnvelope: unknown,
  fallbackPage: number,
  fallbackLimit: number
): PaymentHistoryPageResult {
  const envelope = toRecord(rawEnvelope) ?? {};
  const innerData = toRecord(envelope.data);
  const rawList = Array.isArray(envelope.data)
    ? envelope.data
    : Array.isArray(innerData?.items)
      ? innerData.items
      : Array.isArray(innerData?.transactions)
        ? innerData.transactions
        : Array.isArray(innerData?.data)
          ? innerData.data
          : [];

  const items = rawList
    .map((entry) => mapPaymentTransaction(entry))
    .filter((entry): entry is PaymentTransactionSummary => Boolean(entry));

  const rawPag =
    toRecord(envelope.pagination) ?? toRecord(innerData?.pagination) ?? {};
  const total = toCount(rawPag.total ?? items.length);
  const page = Math.max(1, toCount(rawPag.page ?? fallbackPage));
  const limit = Math.max(1, toCount(rawPag.limit ?? fallbackLimit));
  const computedPages = Math.max(1, Math.ceil(total / limit));
  const pages = Math.max(
    1,
    toCount(rawPag.pages ?? rawPag.totalPages ?? computedPages)
  );

  return {
    items,
    pagination: { total, page, limit, pages },
  };
}
