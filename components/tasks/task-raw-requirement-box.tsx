"use client";

import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";

interface TaskRawRequirementBoxProps {
  rawRequirement?: string | null;
  defaultExpanded?: boolean;
}

export default function TaskRawRequirementBox({
  rawRequirement,
  defaultExpanded = false,
}: TaskRawRequirementBoxProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!rawRequirement?.trim()) return null;

  return (
    <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-950/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-zinc-100/70 dark:hover:bg-zinc-900/60 transition-colors"
      >
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <FileText className="h-3 w-3 text-indigo-500 shrink-0" />
          <span>Original Meeting Requirement</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 shrink-0 transition-transform duration-150 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="px-3 pb-2.5 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/80">
          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
            {rawRequirement}
          </p>
        </div>
      )}
    </div>
  );
}
