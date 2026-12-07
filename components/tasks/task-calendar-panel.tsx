"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import TaskCalendarSummary from "@/components/tasks/task-calendar-summary";
import { formatVnDateKeyToDisplay } from "@/lib/date";
import type {
  CalendarCell,
  TaskScopeMode,
} from "@/hooks/tasks/use-kanban-board";
import type { KanbanTask, TaskCalendarDaySummary } from "@/types/task";

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

function getDayStatusStyle(summary: TaskCalendarDaySummary): {
  dotClass: string;
  badgeClass: string;
  cellAccentClass: string;
  label: string;
} {
  if (summary.overdue > 0) {
    return {
      dotClass: "bg-red-500",
      badgeClass:
        "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/25",
      cellAccentClass:
        "border-red-300/70 dark:border-red-500/30 bg-red-50/40 dark:bg-red-500/[0.06]",
      label: "Có task quá hạn",
    };
  }
  if (summary.total > 0 && summary.done === summary.total) {
    return {
      dotClass: "bg-emerald-500",
      badgeClass:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
      cellAccentClass:
        "border-emerald-300/70 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-500/[0.06]",
      label: "Đã hoàn thành hết",
    };
  }
  if (summary.inProgress > 0 || summary.inReview > 0) {
    return {
      dotClass: "bg-amber-500",
      badgeClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
      cellAccentClass:
        "border-amber-300/70 dark:border-amber-500/30 bg-amber-50/40 dark:bg-amber-500/[0.06]",
      label: "Còn việc đang làm",
    };
  }
  return {
    dotClass: "bg-sky-500",
    badgeClass:
      "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25",
    cellAccentClass:
      "border-sky-300/70 dark:border-sky-500/30 bg-sky-50/40 dark:bg-sky-500/[0.06]",
    label: "Còn việc chưa hoàn thành",
  };
}

interface TaskCalendarPanelProps {
  isOpen: boolean;
  todayKey: string;
  month: number;
  year: number;
  cells: CalendarCell[];
  isLoading: boolean;
  isFetching: boolean;
  scopeMode: TaskScopeMode;
  selectedDate: string;
  isPastSelectedDate: boolean;
  activeScopeLabel: string;
  selectedDaySummary: TaskCalendarDaySummary | null;
  noDeadlineCount: number;
  currentTasks: KanbanTask[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpToToday: () => void;
  onSelectDate: (dateKey: string) => void;
  onSelectNoDeadline: () => void;
  onCreateForActiveScope: () => void;
}

export default function TaskCalendarPanel({
  isOpen,
  todayKey,
  month,
  year,
  cells,
  isLoading,
  isFetching,
  scopeMode,
  selectedDate,
  isPastSelectedDate,
  activeScopeLabel,
  selectedDaySummary,
  noDeadlineCount,
  currentTasks,
  onPrevMonth,
  onNextMonth,
  onJumpToToday,
  onSelectDate,
  onSelectNoDeadline,
  onCreateForActiveScope,
}: TaskCalendarPanelProps) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.section
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 shadow-xs">
            {/* Left: Interactive Monthly Calendar Grid */}
            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Tháng {month}, {year}
                  </h2>
                  {(isLoading || isFetching) && (
                    <Loader2 className="h-3.5 w-3.5 text-indigo-500 animate-spin" />
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onJumpToToday}
                    className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    Hôm nay
                  </button>
                  <button
                    type="button"
                    onClick={onPrevMonth}
                    aria-label="Tháng trước"
                    className="h-7 w-7 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onNextMonth}
                    aria-label="Tháng sau"
                    className="h-7 w-7 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {WEEKDAY_LABELS.map((label) => (
                  <div
                    key={label}
                    className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 py-1"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Calendar Day Cells */}
              <div className="grid grid-cols-7 gap-1.5">
                {cells.map((cell) => {
                  const hasTasks = Boolean(cell.summary && cell.summary.total > 0);
                  const statusStyle =
                    hasTasks && cell.summary
                      ? getDayStatusStyle(cell.summary)
                      : null;
                  const tooltipText =
                    hasTasks && cell.summary
                      ? `${formatVnDateKeyToDisplay(cell.dateKey)} • ${statusStyle?.label ?? ""} • Tổng ${cell.summary.total} (To Do: ${cell.summary.todo}, Doing: ${cell.summary.inProgress}, Review: ${cell.summary.inReview}, Done: ${cell.summary.done}${cell.summary.overdue > 0 ? `, Quá hạn: ${cell.summary.overdue}` : ""})`
                      : formatVnDateKeyToDisplay(cell.dateKey);

                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => onSelectDate(cell.dateKey)}
                      title={tooltipText}
                      className={`relative min-h-[52px] sm:min-h-[58px] p-1.5 rounded-xl border flex flex-col items-start justify-between transition-all cursor-pointer text-left ${
                        cell.isSelected
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                          : cell.isToday
                            ? "bg-indigo-50/80 dark:bg-indigo-500/15 border-indigo-400/70 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-500/20"
                            : cell.inCurrentMonth
                              ? hasTasks && statusStyle
                                ? `${statusStyle.cellAccentClass} text-zinc-900 dark:text-zinc-100 hover:border-indigo-400/70`
                                : "bg-zinc-50/70 dark:bg-zinc-950/40 border-zinc-200/70 dark:border-zinc-800/80 text-zinc-800 dark:text-zinc-200 hover:border-indigo-400/50 hover:bg-white dark:hover:bg-zinc-800/70"
                              : "bg-transparent border-transparent text-zinc-400/60 dark:text-zinc-600 hover:bg-zinc-100/50 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-bold leading-none ${
                            cell.isToday && !cell.isSelected
                              ? "text-indigo-600 dark:text-indigo-400"
                              : ""
                          }`}
                        >
                          {cell.day}
                        </span>
                        {hasTasks && statusStyle && (
                          <span
                            aria-label={statusStyle.label}
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              cell.isSelected ? "ring-1 ring-white/90" : ""
                            } ${statusStyle.dotClass}`}
                          />
                        )}
                      </div>

                      {hasTasks && cell.summary && statusStyle && (
                        <span
                          className={`mt-auto inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold leading-none ${
                            cell.isSelected
                              ? "bg-white/20 text-white border-white/25"
                              : statusStyle.badgeClass
                          }`}
                        >
                          <span>{cell.summary.total}</span>
                          <span className="hidden sm:inline font-semibold opacity-90">
                            task
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Status Dot Legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Quá hạn
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Hoàn thành hết
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Đang thực hiện / review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  Còn việc (To Do)
                </span>
              </div>
            </div>

            {/* Right: Selected Scope Summary & Quick Actions */}
            <TaskCalendarSummary
              todayKey={todayKey}
              scopeMode={scopeMode}
              selectedDate={selectedDate}
              isPastSelectedDate={isPastSelectedDate}
              activeScopeLabel={activeScopeLabel}
              selectedDaySummary={selectedDaySummary}
              noDeadlineCount={noDeadlineCount}
              currentTasks={currentTasks}
              onSelectNoDeadline={onSelectNoDeadline}
              onCreateForActiveScope={onCreateForActiveScope}
            />
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
