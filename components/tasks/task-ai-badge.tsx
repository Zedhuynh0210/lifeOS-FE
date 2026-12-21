"use client";

import { Clock, Sparkles } from "lucide-react";
import type { TaskAiAnalysis } from "@/types/ai-task-analysis";

interface TaskAiBadgeProps {
  analysis?: TaskAiAnalysis | null;
}

export default function TaskAiBadge({ analysis }: TaskAiBadgeProps) {
  if (!analysis) return null;

  const hasHours = typeof analysis.estimatedHours === "number";

  return (
    <span
      title={analysis.summary || "Analyzed by AI"}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/12 border border-violet-500/25 text-violet-700 dark:text-violet-300 text-[10px] font-bold tabular-nums"
    >
      <Sparkles className="h-2.5 w-2.5 shrink-0" />
      <span>AI</span>
      {hasHours && (
        <>
          <span className="opacity-50">·</span>
          <Clock className="h-2.5 w-2.5 shrink-0" />
          <span>{analysis.estimatedHours}h</span>
        </>
      )}
    </span>
  );
}
