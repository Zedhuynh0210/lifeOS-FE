"use client";

import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import type { HabitItem } from "@/types/habit";

interface HabitCardActionsProps {
  habit: HabitItem;
  onEdit: (habit: HabitItem) => void;
  onToggleActive: (habit: HabitItem) => void;
  onDelete: (habit: HabitItem) => void;
  revealOnHover?: boolean;
}

export default function HabitCardActions({
  habit,
  onEdit,
  onToggleActive,
  onDelete,
  revealOnHover = false,
}: HabitCardActionsProps) {
  return (
    <div
      className={`flex items-center gap-0.5 shrink-0 ${
        revealOnHover
          ? "opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
          : ""
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(habit);
        }}
        aria-label={`Edit habit ${habit.name}`}
        title="Edit habit"
        className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleActive(habit);
        }}
        aria-label={habit.isActive ? "Pause habit" : "Resume habit"}
        title={habit.isActive ? "Pause habit" : "Resume habit"}
        className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/10 transition-colors cursor-pointer"
      >
        {habit.isActive ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(habit);
        }}
        aria-label={`Delete habit ${habit.name}`}
        title="Delete habit"
        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
