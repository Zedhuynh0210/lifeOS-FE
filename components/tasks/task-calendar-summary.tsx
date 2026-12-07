"use client";

import { AlertTriangle, Inbox, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatVnDateKeyToDisplay } from "@/lib/date";
import type { TaskScopeMode } from "@/hooks/tasks/use-kanban-board";
import type { KanbanTask, TaskCalendarDaySummary } from "@/types/task";

interface TaskCalendarSummaryProps {
  todayKey: string;
  scopeMode: TaskScopeMode;
  selectedDate: string;
  isPastSelectedDate: boolean;
  activeScopeLabel: string;
  selectedDaySummary: TaskCalendarDaySummary | null;
  noDeadlineCount: number;
  currentTasks: KanbanTask[];
  onSelectNoDeadline: () => void;
  onCreateForActiveScope: () => void;
}

export default function TaskCalendarSummary({
  todayKey,
  scopeMode,
  selectedDate,
  isPastSelectedDate,
  activeScopeLabel,
  selectedDaySummary,
  noDeadlineCount,
  currentTasks,
  onSelectNoDeadline,
  onCreateForActiveScope,
}: TaskCalendarSummaryProps) {
  const summaryStats = selectedDaySummary ?? {
    total: currentTasks.length,
    todo: currentTasks.filter((t) => t.status === "TODO").length,
    inProgress: currentTasks.filter((t) => t.status === "IN_PROGRESS").length,
    inReview: currentTasks.filter((t) => t.status === "IN_REVIEW").length,
    done: currentTasks.filter((t) => t.status === "DONE").length,
    overdue: 0,
  };

  return (
    <div className="lg:col-span-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 p-4 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Đang hiển thị trên Kanban
          </p>
          <h3 className="text-base font-extrabold text-zinc-900 dark:text-white mt-0.5">
            {activeScopeLabel}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
            <span className="text-[10px] font-semibold text-zinc-400">
              To Do
            </span>
            <p className="text-lg font-extrabold text-zinc-800 dark:text-zinc-100">
              {summaryStats.todo}
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
            <span className="text-[10px] font-semibold text-indigo-500">
              In Progress
            </span>
            <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
              {summaryStats.inProgress}
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
            <span className="text-[10px] font-semibold text-amber-500">
              In Review
            </span>
            <p className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
              {summaryStats.inReview}
            </p>
          </div>
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2">
            <span className="text-[10px] font-semibold text-emerald-500">
              Done
            </span>
            <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {summaryStats.done}
            </p>
          </div>
        </div>

        {summaryStats.overdue > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-600 dark:text-red-400">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{summaryStats.overdue} task quá hạn trong ngày này</span>
          </div>
        )}
      </div>

      <div className="space-y-2 pt-2 border-t border-zinc-200/70 dark:border-zinc-800/80">
        <Button
          type="button"
          onClick={onCreateForActiveScope}
          className="w-full h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>
            {isPastSelectedDate
              ? `Tạo task cho hôm nay (${formatVnDateKeyToDisplay(todayKey)})`
              : scopeMode === "date"
                ? `Tạo task cho ${formatVnDateKeyToDisplay(selectedDate)}`
                : "Tạo task mới"}
          </span>
        </Button>

        {scopeMode !== "noDeadline" && noDeadlineCount > 0 && (
          <button
            type="button"
            onClick={onSelectNoDeadline}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-indigo-500/40 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Inbox className="h-3.5 w-3.5 text-zinc-400" />
              Chưa xếp lịch (No Date)
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold">
              {noDeadlineCount}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
