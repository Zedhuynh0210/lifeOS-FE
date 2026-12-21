"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  Clock,
  Sparkles,
  Target,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import type { TaskAiAnalysis } from "@/types/ai-task-analysis";

interface TaskAiAnalysisCardProps {
  analysis: TaskAiAnalysis | null | undefined;
  currentDescription?: string;
  defaultExpanded?: boolean;
}

export default function TaskAiAnalysisCard({
  analysis,
  currentDescription,
  defaultExpanded = true,
}: TaskAiAnalysisCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!analysis) return null;

  const analyzedLabel = formatVnDateTime(analysis.analyzedAt);
  const showDetailed =
    Boolean(analysis.detailedDescription) &&
    analysis.detailedDescription?.trim() !== currentDescription?.trim();

  return (
    <div className="rounded-xl border border-violet-500/25 bg-gradient-to-br from-violet-500/[0.06] via-indigo-500/[0.04] to-transparent dark:from-violet-500/12 dark:via-indigo-500/8 dark:to-zinc-950/40 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-violet-500/5 transition-colors"
      >
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-violet-700 dark:text-violet-300">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>AI Insights</span>
          </span>

          {typeof analysis.estimatedHours === "number" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/85 dark:bg-zinc-900/85 border border-violet-500/20 text-[10px] font-bold text-violet-700 dark:text-violet-300 tabular-nums">
              <Clock className="h-2.5 w-2.5" />
              Est: ~{analysis.estimatedHours}h
            </span>
          )}

          {analysis.suggestedPriority && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/85 dark:bg-zinc-900/85 border border-indigo-500/20 text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
              <Target className="h-2.5 w-2.5" />
              Suggested: {analysis.suggestedPriority}
            </span>
          )}
        </div>

        <ChevronDown
          className={`h-3.5 w-3.5 text-violet-500 shrink-0 transition-transform duration-150 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="px-3.5 pb-3 pt-1 space-y-2.5 border-t border-violet-500/15 text-xs">
          {analysis.summary && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600/80 dark:text-violet-400/90 mb-0.5">
                Summary
              </p>
              <p className="text-zinc-700 dark:text-zinc-200 leading-relaxed">
                {analysis.summary}
              </p>
            </div>
          )}

          {showDetailed && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600/80 dark:text-violet-400/90 mb-0.5">
                Detailed Description
              </p>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {analysis.detailedDescription}
              </p>
            </div>
          )}

          {analysis.risksAndTips && analysis.risksAndTips.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                <span>Risks &amp; Tips</span>
              </p>
              <ul className="space-y-1">
                {analysis.risksAndTips.map((tip, idx) => (
                  <li
                    key={`${idx}-${tip.slice(0, 16)}`}
                    className="flex items-start gap-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 leading-snug"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(analyzedLabel || analysis.model) && (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-violet-500/10 text-[10px] text-zinc-400">
              <span>{analyzedLabel ? `Analyzed ${analyzedLabel}` : ""}</span>
              {analysis.model && (
                <span className="font-mono truncate max-w-[180px]">
                  {analysis.model}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
