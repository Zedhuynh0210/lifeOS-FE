import type { TaskAiAnalysis } from "@/types/ai-task-analysis";

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as UnknownRecord)
    : null;
}

function asString(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function asNumber(v: unknown): number | null {
  const n = Number(v);
  return typeof v !== "undefined" && v !== null && v !== "" && Number.isFinite(n)
    ? n
    : null;
}

function asStringList(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const items = v
    .map((item) => {
      if (typeof item === "string") return item.trim();
      const rec = asRecord(item);
      return (
        asString(rec?.title) || asString(rec?.text) || asString(rec?.name) || ""
      );
    })
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

export function normalizeTaskAiAnalysis(raw: unknown): TaskAiAnalysis | null {
  const rec = asRecord(raw);
  if (!rec) return null;

  const risksAndTips =
    asStringList(rec.risksAndTips) ??
    asStringList(rec.risks) ??
    asStringList(rec.tips);

  const analysis: TaskAiAnalysis = {
    summary: asString(rec.summary) || asString(rec.overview),
    detailedDescription:
      asString(rec.detailedDescription) ||
      asString(rec.suggestedDescription) ||
      asString(rec.description),
    suggestedPriority:
      asString(rec.suggestedPriority) || asString(rec.priority),
    estimatedHours: asNumber(rec.estimatedHours),
    risksAndTips,
    model: asString(rec.model),
    analyzedAt: asString(rec.analyzedAt) ?? null,
  };

  const hasContent = Boolean(
    analysis.summary ||
      analysis.detailedDescription ||
      analysis.suggestedPriority ||
      analysis.estimatedHours !== null ||
      analysis.risksAndTips?.length ||
      analysis.analyzedAt
  );

  return hasContent ? analysis : null;
}
