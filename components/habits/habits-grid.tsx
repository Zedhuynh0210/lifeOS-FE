"use client";

import { Flame, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import HabitCard from "@/components/habits/habit-card";
import type {
  HabitDateMode,
  HabitItem,
  HabitsDisplayMode,
} from "@/types/habit";

interface HabitsGridProps {
  habits: HabitItem[];
  selectedDate: string;
  dateMode: HabitDateMode;
  last7DateKeys: string[];
  displayMode: HabitsDisplayMode;
  isLoading: boolean;
  checkingInIds: string[];
  hasActiveFilters: boolean;
  onCreateHabit: () => void;
  onClearFilters: () => void;
  onToggleCheckIn: (habit: HabitItem) => void;
  onViewDetail: (habit: HabitItem) => void;
  onEditHabit: (habit: HabitItem) => void;
  onToggleActive: (habit: HabitItem) => void;
  onDeleteHabit: (habit: HabitItem) => void;
}

export default function HabitsGrid({
  habits,
  selectedDate,
  dateMode,
  last7DateKeys,
  displayMode,
  isLoading,
  checkingInIds,
  hasActiveFilters,
  onCreateHabit,
  onClearFilters,
  onToggleCheckIn,
  onViewDetail,
  onEditHabit,
  onToggleActive,
  onDeleteHabit,
}: HabitsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-52 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
          />
        ))}
      </div>
    );
  }

  if (habits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-14 px-6 flex flex-col items-center justify-center text-center gap-3">
        <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Flame className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            {hasActiveFilters
              ? "No matching habits found"
              : dateMode === "past"
                ? "No habits recorded for this date"
                : "No habits tracked yet"}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm">
            {hasActiveFilters
              ? "Try adjusting your search query or filter pills."
              : dateMode === "past"
                ? "Only habits created on or before this date appear in past history."
                : "Create your first habit to start building daily consistency and streaks."}
          </p>
        </div>
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Clear Filters
          </Button>
        ) : (
          <Button
            type="button"
            onClick={onCreateHabit}
            className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New Habit
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={
        displayMode === "grid"
          ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          : "flex flex-col gap-2.5"
      }
    >
      {habits.map((habit) => (
        <HabitCard
          key={habit.id}
          habit={habit}
          selectedDate={selectedDate}
          dateMode={dateMode}
          last7DateKeys={last7DateKeys}
          displayMode={displayMode}
          isCheckingIn={checkingInIds.includes(habit.id)}
          onToggleCheckIn={onToggleCheckIn}
          onViewDetail={onViewDetail}
          onEdit={onEditHabit}
          onToggleActive={onToggleActive}
          onDelete={onDeleteHabit}
        />
      ))}
    </div>
  );
}
