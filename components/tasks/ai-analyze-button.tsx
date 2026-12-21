"use client";

import { Loader2, Lock, RefreshCw, Sparkles } from "lucide-react";

interface AiAnalyzeButtonProps {
  canUseAi: boolean;
  hasAnalysis?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  label?: string;
  size?: "sm" | "md";
  onClick: () => void;
}

export default function AiAnalyzeButton({
  canUseAi,
  hasAnalysis = false,
  isLoading = false,
  disabled = false,
  label,
  size = "sm",
  onClick,
}: AiAnalyzeButtonProps) {
  const sizeClass =
    size === "md"
      ? "h-9 px-3 text-xs rounded-xl"
      : "h-8 px-2.5 text-[11px] rounded-xl";

  const resolvedLabel =
    label ??
    (isLoading
      ? "AI is analyzing..."
      : hasAnalysis
        ? "Re-analyze with AI"
        : "AI Analyze");

  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      onClick={onClick}
      title={
        canUseAi
          ? hasAnalysis
            ? "Re-analyze this task with AI"
            : "Analyze this task with AI"
          : "PRO feature — upgrade to PRO to unlock AI Task Analysis"
      }
      className={`${sizeClass} font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-55 ${
        canUseAi
          ? "border border-violet-500/35 bg-gradient-to-r from-violet-500/12 to-indigo-500/12 hover:from-violet-500/20 hover:to-indigo-500/20 text-violet-700 dark:text-violet-300"
          : "border border-amber-500/30 bg-amber-500/8 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300"
      }`}
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
      ) : hasAnalysis ? (
        <RefreshCw className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
      )}
      <span>{resolvedLabel}</span>
      {!canUseAi && (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] font-extrabold uppercase tracking-wider leading-none">
          <Lock className="h-2.5 w-2.5" />
          PRO
        </span>
      )}
    </button>
  );
}
