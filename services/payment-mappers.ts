import type {
  BillingCycle,
  BillingPlanCode,
  BillingPlanItem,
  PaymentPlansData,
  PlanLimitDisplay,
  PlanTierCode,
  PlanTierItem,
} from "@/types/payment";

type RawRecord = Record<string, unknown>;

const TIER_ORDER: PlanTierCode[] = ["FREE", "PLUS", "PRO"];

const LIMIT_LABEL_MAP: Record<string, string> = {
  maxTasks: "Tasks", tasksPerMonth: "Tasks / month", maxActiveTasks: "Active tasks",
  maxHabits: "Habits", maxActiveHabits: "Active habits", maxNotes: "Notes",
  maxNoteFolders: "Note folders", maxExpenses: "Expenses", maxCategories: "Categories",
  maxGroupChats: "Group chats", maxChatFilesPerMessage: "Files / message",
  maxFileSizeMb: "Max upload size", maxUploadSizeMb: "Max upload size",
  maxAttachmentSizeMb: "Max attachment", maxStorageMb: "Storage",
  maxGroupMembers: "Group chat size", maxCallDurationMinutes: "Call duration",
  maxCallParticipants: "Call participants", aiRequestsPerDay: "AI requests / day",
  aiRequestsPerMonth: "AI requests / month",
};

const FEATURE_OBJECT_LABELS: Record<string, string> = {
  canCreateGroupChat: "Create group chats",
  canHostMeeting: "Host voice & video calls",
  canUseAiTaskAnalysis: "AI task analysis",
  canUseFaceAttendance: "Face attendance",
};

export function toRecord(val: unknown): RawRecord | null {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as RawRecord)
    : null;
}

function toStringVal(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function toNumberVal(val: unknown): number | undefined {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export function normalizePlanTierCode(raw: unknown): PlanTierCode {
  const upper = String(raw || "").toUpperCase();
  if (upper.startsWith("PRO")) return "PRO";
  if (upper.startsWith("PLUS")) return "PLUS";
  return "FREE";
}

function normalizeBillingCycle(raw: unknown, planCode?: string): BillingCycle {
  const upper = String(raw || "").toUpperCase();
  if (upper.includes("YEAR") || upper === "ANNUAL" || upper === "ANNUALLY") return "YEARLY";
  if (upper.includes("MONTH")) return "MONTHLY";
  return planCode && planCode.toUpperCase().includes("YEAR") ? "YEARLY" : "MONTHLY";
}

function mapBillingPlan(
  raw: unknown,
  fallbackKey?: string,
  fallbackTier?: PlanTierCode
): BillingPlanItem | null {
  const rec = toRecord(raw);
  if (!rec) return null;

  const planCode = toStringVal(rec.planCode) || toStringVal(rec.code) || toStringVal(rec.id) || toStringVal(fallbackKey);
  const cycle = normalizeBillingCycle(rec.cycle ?? rec.billingCycle ?? rec.interval ?? rec.period ?? fallbackKey, planCode);
  const tier = fallbackTier ?? normalizePlanTierCode(rec.tier ?? rec.planTier ?? planCode);
  const resolvedCode: BillingPlanCode = planCode || (tier === "FREE" ? "FREE" : `${tier}_${cycle}`);
  const price = toNumberVal(rec.price) ?? toNumberVal(rec.amount) ?? toNumberVal(rec.priceVnd) ?? 0;
  const originalPrice = toNumberVal(rec.originalPrice ?? rec.compareAtPrice);
  const discountPercent = toNumberVal(rec.discountPercent ?? rec.savingsPercent ?? rec.discount);
  const durationDays = toNumberVal(rec.durationDays ?? rec.days);
  const monthlyEquivalent =
    toNumberVal(rec.monthlyEquivalent ?? rec.pricePerMonth) ??
    (cycle === "YEARLY" && price > 0 ? Math.round(price / 12) : undefined);

  return {
    planCode: resolvedCode,
    tier,
    cycle,
    name: toStringVal(rec.name) || `${tier} ${cycle === "YEARLY" ? "Yearly" : "Monthly"}`,
    price,
    originalPrice,
    monthlyEquivalent,
    currency: toStringVal(rec.currency) || "VND",
    discountPercent,
    durationDays,
  };
}

function parseBillingPlansList(raw: unknown): BillingPlanItem[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => mapBillingPlan(item))
      .filter((item): item is BillingPlanItem => Boolean(item));
  }
  const rec = toRecord(raw);
  if (!rec) return [];
  return Object.entries(rec)
    .map(([key, value]) => mapBillingPlan(value, key))
    .filter((item): item is BillingPlanItem => Boolean(item));
}

function humanizeLimitKey(key: string): string {
  if (LIMIT_LABEL_MAP[key]) return LIMIT_LABEL_MAP[key];
  return key
    .replace(/^max/i, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

function formatLimitValue(key: string, val: unknown): string | null {
  if (val === null || val === undefined) return "Unlimited";
  if (typeof val === "boolean") return val ? "Included" : "Not included";
  if (typeof val === "number") {
    if (val < 0 || val === Infinity) return "Unlimited";
    const lowerKey = key.toLowerCase();
    if (lowerKey.includes("mb")) return `${val} MB`;
    if (lowerKey.includes("gb")) return `${val} GB`;
    if (lowerKey.includes("minute")) return `${val} min`;
    return val.toLocaleString("en-US");
  }
  const str = String(val).trim();
  if (!str) return null;
  if (str.toLowerCase() === "unlimited" || str === "-1") return "Unlimited";
  return str;
}

function parseLimits(raw: unknown): PlanLimitDisplay[] {
  const rec = toRecord(raw);
  if (!rec) return [];
  const items: PlanLimitDisplay[] = [];
  for (const [key, val] of Object.entries(rec)) {
    if (typeof val === "object" && val !== null) continue;
    const formatted = formatLimitValue(key, val);
    if (!formatted) continue;
    items.push({ key, label: humanizeLimitKey(key), value: formatted });
  }
  return items;
}

function parseFeatures(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    const list: string[] = [];
    for (const item of raw) {
      if (typeof item === "string" && item.trim()) {
        list.push(item.trim());
      } else {
        const rec = toRecord(item);
        if (!rec) continue;
        if (rec.included === false || rec.enabled === false) continue;
        const text =
          toStringVal(rec.label) ||
          toStringVal(rec.name) ||
          toStringVal(rec.text) ||
          toStringVal(rec.title);
        if (text) list.push(text);
      }
    }
    return list;
  }
  const rec = toRecord(raw);
  if (!rec) return [];
  return Object.entries(rec)
    .filter(([, enabled]) => Boolean(enabled))
    .map(([key]) => FEATURE_OBJECT_LABELS[key] || humanizeLimitKey(key));
}

function extractTierOptions(
  rawOptions: unknown,
  tier: PlanTierCode,
  allBillingPlans: BillingPlanItem[]
): { monthlyPlan: BillingPlanItem | null; yearlyPlan: BillingPlanItem | null } {
  const fromOptions: BillingPlanItem[] = [];
  if (Array.isArray(rawOptions)) {
    rawOptions.forEach((opt) => {
      const mapped = mapBillingPlan(opt, undefined, tier);
      if (mapped) fromOptions.push(mapped);
    });
  } else {
    const rec = toRecord(rawOptions);
    if (rec) {
      Object.entries(rec).forEach(([key, val]) => {
        const mapped = mapBillingPlan(val, key, tier);
        if (mapped) fromOptions.push(mapped);
      });
    }
  }

  const combined = [
    ...fromOptions,
    ...allBillingPlans.filter((p) => p.tier === tier),
  ];

  return {
    monthlyPlan: combined.find((p) => p.cycle === "MONTHLY") ?? null,
    yearlyPlan: combined.find((p) => p.cycle === "YEARLY") ?? null,
  };
}

function mapTierItem(
  raw: unknown,
  allBillingPlans: BillingPlanItem[],
  fallbackKey?: string
): PlanTierItem | null {
  const rec = toRecord(raw);
  if (!rec) return null;

  const code = normalizePlanTierCode(
    rec.tier ?? rec.code ?? rec.id ?? rec.name ?? fallbackKey
  );
  const { monthlyPlan, yearlyPlan } = extractTierOptions(
    rec.billingOptions ?? rec.plans,
    code,
    allBillingPlans
  );

  const defaultName =
    code === "PRO" ? "Pro" : code === "PLUS" ? "Plus" : "Free";
  const defaultDesc =
    code === "PRO"
      ? "Unlimited power for heavy workflows, calls, and deep analytics."
      : code === "PLUS"
        ? "Everything you need to level up daily productivity and habits."
        : "Essential tools to organize tasks, notes, and daily habits.";

  return {
    code,
    name: toStringVal(rec.name) || defaultName,
    description: toStringVal(rec.description) || defaultDesc,
    badge:
      toStringVal(rec.badge) || (code === "PLUS" ? "Most Popular" : undefined),
    highlighted: Boolean(rec.highlighted ?? rec.isPopular ?? code === "PLUS"),
    limits: parseLimits(rec.limits),
    features: parseFeatures(rec.features),
    monthlyPlan,
    yearlyPlan,
  };
}

export function mapPaymentPlansResponse(rawData: unknown): PaymentPlansData {
  const data = toRecord(rawData) ?? {};
  const billingPlans = parseBillingPlansList(data.billingPlans);

  const rawTiers = data.tiers;
  let tiers: PlanTierItem[] = [];
  if (Array.isArray(rawTiers)) {
    tiers = rawTiers
      .map((item) => mapTierItem(item, billingPlans))
      .filter((item): item is PlanTierItem => Boolean(item));
  } else {
    const tiersRec = toRecord(rawTiers);
    if (tiersRec) {
      tiers = Object.entries(tiersRec)
        .map(([key, value]) => mapTierItem(value, billingPlans, key))
        .filter((item): item is PlanTierItem => Boolean(item));
    }
  }

  tiers.sort(
    (a, b) => TIER_ORDER.indexOf(a.code) - TIER_ORDER.indexOf(b.code)
  );

  const detectedDiscount =
    billingPlans.find((p) => p.cycle === "YEARLY" && p.discountPercent)
      ?.discountPercent ?? 20;

  return {
    tiers,
    billingPlans,
    yearlyDiscountPercent: Math.round(detectedDiscount),
  };
}
