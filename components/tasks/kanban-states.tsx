"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KANBAN_COLUMNS } from "@/components/tasks/kanban-data";

export function KanbanErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-red-600 dark:text-red-400">
            Could not load tasks from server
          </p>
          <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-0.5">
            {message}
          </p>
        </div>
      </div>
      <Button
        type="button"
        onClick={onRetry}
        variant="outline"
        className="h-9 px-4 rounded-xl border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold cursor-pointer shrink-0"
      >
        Try Again
      </Button>
    </div>
  );
}

export function KanbanSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {KANBAN_COLUMNS.map((col) => (
        <div
          key={col.id}
          className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/60 dark:bg-zinc-900/45 p-3 min-h-[420px] flex flex-col gap-3 animate-pulse"
        >
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200/70 dark:border-zinc-800/70">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
              <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="h-5 w-6 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          </div>
          {[1, 2].map((skeletonCard) => (
            <div
              key={skeletonCard}
              className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800/80 p-3.5 space-y-2.5"
            >
              <div className="flex gap-2">
                <div className="h-4 w-14 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-4 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <div className="h-4 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
              <div className="h-3 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
