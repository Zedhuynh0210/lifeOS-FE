"use client";

import {
  CalendarDays,
  CalendarRange,
  ChevronDown,
  ChevronUp,
  Inbox,
  Layers,
  Sun,
} from "lucide-react";
import { formatVnDateKeyToDisplay } from "@/lib/date";
import type { TaskScopeMode } from "@/hooks/tasks/use-kanban-board";

interface TaskScopeBarProps {
  todayKey: string;
  scopeMode: TaskScopeMode;
  selectedDate: string;
  noDeadlineCount: number;
  isCalendarOpen: boolean;
  onJumpToToday: () => void;
  onSelectNoDeadline: () => void;
  onSelectThisWeek: () => void;
  onSelectAllTasks: () => void;
  onToggleCalendar: () => void;
}

export default function TaskScopeBar({
  todayKey,
  scopeMode,
  selectedDate,
  noDeadlineCount,
  isCalendarOpen,
  onJumpToToday,
  onSelectNoDeadline,
  onSelectThisWeek,
  onSelectAllTasks,
  onToggleCalendar,
}: TaskScopeBarProps) {
  const isTodaySelected = scopeMode === "date" && selectedDate === todayKey;
  const isCustomDateSelected =
    scopeMode === "date" && selectedDate !== todayKey;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onJumpToToday}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            isTodaySelected
              ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
              : "bg-zinc-100/80 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-800"
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
          <span>Hôm nay</span>
        </button>

        {isCustomDateSelected && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{formatVnDateKeyToDisplay(selectedDate)}</span>
          </span>
        )}

        <button
          type="button"
          onClick={onSelectNoDeadline}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            scopeMode === "noDeadline"
              ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
              : "bg-zinc-100/80 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-800"
          }`}
        >
          <Inbox className="h-3.5 w-3.5" />
          <span>Chưa xếp lịch</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
              scopeMode === "noDeadline"
                ? "bg-white/20 text-white"
                : "bg-zinc-200/90 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200"
            }`}
          >
            {noDeadlineCount}
          </span>
        </button>

        <button
          type="button"
          onClick={onSelectThisWeek}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            scopeMode === "week"
              ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
              : "bg-zinc-100/80 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-800"
          }`}
        >
          <CalendarRange className="h-3.5 w-3.5" />
          <span>Tuần này</span>
        </button>

        <button
          type="button"
          onClick={onSelectAllTasks}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            scopeMode === "all"
              ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
              : "bg-zinc-100/80 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-800"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Tất cả task</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleCalendar}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
      >
        <CalendarDays className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        <span>{isCalendarOpen ? "Ẩn lịch tháng" : "Hiện lịch tháng"}</span>
        {isCalendarOpen ? (
          <ChevronUp className="h-3.5 w-3.5 text-zinc-400" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
        )}
      </button>
    </div>
  );
}
