"use client";

import { FileText, Flame } from "lucide-react";
import { formatVnDateKeyToDisplay } from "@/lib/date";
import type {
  CalendarDayTasksSummary,
  UnifiedCalendarCell,
} from "@/types/calendar";

function getTaskIndicatorStyle(tasks: CalendarDayTasksSummary) {
  if (tasks.overdue > 0) {
    return {
      dot: "bg-red-500",
      badge: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/25",
      label: "Có task quá hạn",
    };
  }
  if (tasks.total > 0 && tasks.done === tasks.total) {
    return {
      dot: "bg-emerald-500",
      badge:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
      label: "Hoàn thành hết",
    };
  }
  if (tasks.inProgress > 0 || tasks.inReview > 0) {
    return {
      dot: "bg-amber-500",
      badge:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
      label: "Đang thực hiện",
    };
  }
  return {
    dot: "bg-sky-500",
    badge: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25",
    label: "Còn việc",
  };
}

interface CalendarDayCellProps {
  cell: UnifiedCalendarCell;
  onSelect: (dateKey: string) => void;
}

export default function CalendarDayCell({
  cell,
  onSelect,
}: CalendarDayCellProps) {
  const summary = cell.summary;
  const hasTasks = Boolean(summary && summary.tasks.total > 0);
  const hasHabits = Boolean(summary && summary.habits.totalDaily > 0);
  const hasNotes = Boolean(summary && summary.notes.total > 0);
  const taskStyle =
    hasTasks && summary ? getTaskIndicatorStyle(summary.tasks) : null;
  const habitsDoneAll =
    hasHabits &&
    summary &&
    summary.habits.completed >= summary.habits.totalDaily;

  return (
    <button
      type="button"
      onClick={() => onSelect(cell.dateKey)}
      title={formatVnDateKeyToDisplay(cell.dateKey)}
      className={`min-h-[68px] sm:min-h-[82px] p-1.5 sm:p-2 rounded-xl border flex flex-col justify-between gap-1 text-left transition-all cursor-pointer ${
        cell.isSelected
          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25"
          : cell.isToday
            ? "bg-indigo-50/80 dark:bg-indigo-500/12 border-indigo-400/70 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-500/20"
            : cell.inCurrentMonth
              ? "bg-zinc-50/70 dark:bg-zinc-950/40 border-zinc-200/70 dark:border-zinc-800/80 text-zinc-800 dark:text-zinc-200 hover:border-indigo-400/60 hover:bg-white dark:hover:bg-zinc-800/70"
              : "bg-transparent border-transparent text-zinc-400/60 dark:text-zinc-600 hover:bg-zinc-100/50 dark:hover:bg-zinc-800/40"
      }`}
    >
      <div className="w-full flex items-center justify-between gap-1">
        <span className="text-xs font-bold leading-none">{cell.day}</span>
        {hasTasks && taskStyle && (
          <span
            aria-label={taskStyle.label}
            className={`h-2 w-2 rounded-full shrink-0 ${
              cell.isSelected ? "ring-1 ring-white/90" : ""
            } ${taskStyle.dot}`}
          />
        )}
      </div>

      {(hasTasks || hasHabits || hasNotes) && summary && (
        <div className="flex flex-wrap items-center gap-1 mt-auto">
          {hasTasks && taskStyle && (
            <span
              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border text-[10px] font-bold leading-none ${
                cell.isSelected
                  ? "bg-white/20 text-white border-white/25"
                  : taskStyle.badge
              }`}
            >
              {summary.tasks.total}
              <span className="hidden md:inline font-semibold opacity-90">
                T
              </span>
            </span>
          )}

          {hasHabits && (
            <span
              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none ${
                cell.isSelected
                  ? "bg-white/15 text-white"
                  : habitsDoneAll
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
            >
              <Flame className="h-2.5 w-2.5 hidden sm:inline" />
              {summary.habits.completed}/{summary.habits.totalDaily}
            </span>
          )}

          {hasNotes && (
            <span
              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none ${
                cell.isSelected
                  ? "bg-white/15 text-white"
                  : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
              }`}
            >
              <FileText className="h-2.5 w-2.5 hidden sm:inline" />
              {summary.notes.total}
            </span>
          )}
        </div>
      )}
    </button>
  );
}
