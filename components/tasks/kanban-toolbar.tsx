"use client";

import { Search, X, Columns3, List } from "lucide-react";
import type {
  PriorityFilterValue,
  TaskSourceFilter,
  TasksViewMode,
} from "@/hooks/tasks/use-kanban-board";

const SOURCE_FILTER_OPTIONS: ReadonlyArray<{
  value: TaskSourceFilter;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "personal", label: "Personal" },
  { value: "meeting", label: "Meeting" },
];

const PRIORITY_FILTER_OPTIONS: readonly PriorityFilterValue[] = [
  "all",
  "urgent",
  "high",
  "medium",
  "low",
];

interface KanbanToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  sourceFilter: TaskSourceFilter;
  onSourceChange: (val: TaskSourceFilter) => void;
  priorityFilter: PriorityFilterValue;
  onPriorityChange: (val: PriorityFilterValue) => void;
  tagFilter: string;
  onTagChange: (val: string) => void;
  availableTags: string[];
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  viewMode: TasksViewMode;
  onViewModeChange: (mode: TasksViewMode) => void;
}

export default function KanbanToolbar({
  searchQuery,
  onSearchChange,
  sourceFilter,
  onSourceChange,
  priorityFilter,
  onPriorityChange,
  tagFilter,
  onTagChange,
  availableTags,
  hasActiveFilters,
  onClearFilters,
  viewMode,
  onViewModeChange,
}: KanbanToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[200px] sm:max-w-xs">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks or tags..."
            className="w-full h-9 pl-9 pr-8 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 max-w-full overflow-x-auto">
          {SOURCE_FILTER_OPTIONS.map((opt) => {
            const active = sourceFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSourceChange(opt.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 max-w-full overflow-x-auto">
          {PRIORITY_FILTER_OPTIONS.map((level) => {
            const active = priorityFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onPriorityChange(level)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>

        <select
          value={tagFilter}
          onChange={(e) => onTagChange(e.target.value)}
          aria-label="Filter by tag"
          className="h-9 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
        >
          <option value="all">All Tags</option>
          {availableTags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-1 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 self-start md:self-auto shrink-0">
        <button
          type="button"
          onClick={() => onViewModeChange("board")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === "board"
              ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <Columns3 className="h-3.5 w-3.5" />
          Board
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange("list")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === "list"
              ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <List className="h-3.5 w-3.5" />
          List
        </button>
      </div>
    </div>
  );
}
