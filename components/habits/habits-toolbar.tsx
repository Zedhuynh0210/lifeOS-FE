"use client";

import { LayoutGrid, List, Search, X } from "lucide-react";
import type {
  HabitFrequencyFilter,
  HabitsDisplayMode,
  HabitStatusFilter,
} from "@/types/habit";

interface HabitsToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  frequencyFilter: HabitFrequencyFilter;
  onFrequencyFilterChange: (val: HabitFrequencyFilter) => void;
  statusFilter: HabitStatusFilter;
  onStatusFilterChange: (val: HabitStatusFilter) => void;
  displayMode: HabitsDisplayMode;
  onDisplayModeChange: (mode: HabitsDisplayMode) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const FREQUENCY_PILLS: Array<{ id: HabitFrequencyFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "DAILY", label: "Daily" },
  { id: "WEEKLY", label: "Weekly" },
  { id: "paused", label: "Paused" },
];

const STATUS_PILLS: Array<{ id: HabitStatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Done" },
];

export default function HabitsToolbar({
  searchQuery,
  onSearchChange,
  frequencyFilter,
  onFrequencyFilterChange,
  statusFilter,
  onStatusFilterChange,
  displayMode,
  onDisplayModeChange,
  hasActiveFilters,
  onClearFilters,
}: HabitsToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
        {/* Search */}
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[190px] sm:max-w-xs">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search habits..."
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

        {/* Frequency Pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 max-w-full overflow-x-auto">
          {FREQUENCY_PILLS.map((pill) => {
            const active = frequencyFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onFrequencyFilterChange(pill.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 max-w-full overflow-x-auto">
          {STATUS_PILLS.map((pill) => {
            const active = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onStatusFilterChange(pill.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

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

      {/* Display Switch */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 self-start lg:self-auto shrink-0">
        <button
          type="button"
          onClick={() => onDisplayModeChange("grid")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            displayMode === "grid"
              ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          Cards
        </button>
        <button
          type="button"
          onClick={() => onDisplayModeChange("list")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            displayMode === "list"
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
