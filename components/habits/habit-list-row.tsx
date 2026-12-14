"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import HabitCardActions from "@/components/habits/habit-card-actions";
import HabitCheckInButton from "@/components/habits/habit-checkin-button";
import HabitIcon from "@/components/habits/habit-icon";
import { getShortDayLabel } from "@/hooks/habits/habit-mock-data";
import type { HabitDateMode, HabitItem } from "@/types/habit";

interface HabitListRowProps {
  habit: HabitItem;
  selectedDate: string;
  dateMode: HabitDateMode;
  last7DateKeys: string[];
  isCheckingIn: boolean;
  onToggleCheckIn: (habit: HabitItem) => void;
  onViewDetail: (habit: HabitItem) => void;
  onEdit: (habit: HabitItem) => void;
  onToggleActive: (habit: HabitItem) => void;
  onDelete: (habit: HabitItem) => void;
}

export default function HabitListRow({
  habit,
  selectedDate,
  dateMode,
  last7DateKeys,
  isCheckingIn,
  onToggleCheckIn,
  onViewDetail,
  onEdit,
  onToggleActive,
  onDelete,
}: HabitListRowProps) {
  const color = habit.color || "#6366f1";
  const isFuture = dateMode === "future";
  const isPast = dateMode === "past";
  const isWeekly = habit.frequency === "WEEKLY";
  const isWeeklyDone = isWeekly && !isFuture && habit.isWeeklyCompleted;
  const isDoneTodayOnly =
    isWeekly && !isFuture && !habit.isWeeklyCompleted && habit.isCheckedInToday;
  const isChecked =
    !isFuture &&
    (habit.isCheckedIn || habit.isWeeklyCompleted || habit.isCheckedInToday);
  const isMultiDaily = !isWeekly && habit.targetCount > 1;
  const showProgressPill = isMultiDaily || isWeekly;
  const isTargetMet = isWeekly ? isWeeklyDone : isChecked;
  const displayCount = isFuture ? 0 : habit.checkinCount;
  const streakUnit = isWeekly ? "w" : "d";
  const completedTooltip = isWeeklyDone
    ? "Completed this week"
    : isDoneTodayOnly
      ? "Checked in today — come back tomorrow for your next session"
      : "Completed for this day";
  const freqLabel = isWeekly
    ? `${habit.targetCount}x / week`
    : habit.targetCount > 1
      ? `${habit.targetCount}x / day`
      : "Daily";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      role="button"
      tabIndex={0}
      onClick={() => onViewDetail(habit)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onViewDetail(habit);
        }
      }}
      className={`group rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-pointer ${
        !habit.isActive
          ? "opacity-65 border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40"
          : isChecked
            ? "border-emerald-500/35 bg-emerald-500/[0.04] dark:bg-emerald-500/[0.07]"
            : "border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 hover:border-indigo-500/40"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <HabitCheckInButton
          habitName={habit.name}
          color={color}
          size="sm"
          isActive={habit.isActive}
          isFuture={isFuture}
          isPast={isPast}
          isChecked={isChecked}
          isMultiDaily={isMultiDaily}
          displayCount={displayCount}
          targetCount={habit.targetCount}
          completedTooltip={completedTooltip}
          isCheckingIn={isCheckingIn}
          onClick={() => onToggleCheckIn(habit)}
        />

        <div
          className="h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
          style={{
            backgroundColor: `${color}16`,
            borderColor: `${color}35`,
            color,
          }}
        >
          <HabitIcon icon={habit.icon} alt={habit.name} className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3
              className={`text-sm font-bold truncate ${
                isChecked
                  ? "text-zinc-500 dark:text-zinc-400 line-through"
                  : "text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
              }`}
            >
              {habit.name}
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
              {freqLabel}
            </span>
            {showProgressPill && (
              <span
                className="px-2 py-0.5 rounded-md text-[10px] font-extrabold border"
                style={{
                  backgroundColor: isTargetMet ? "#10b98118" : `${color}15`,
                  borderColor: isTargetMet ? "#10b98135" : `${color}35`,
                  color: isTargetMet ? "#10b981" : color,
                }}
              >
                {displayCount}/{habit.targetCount}
                {isWeekly ? " this week" : ""}
              </span>
            )}
            {isWeeklyDone && habit.isActive && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                Completed this week
              </span>
            )}
            {isDoneTodayOnly && habit.isActive && (
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold">
                Done today
              </span>
            )}
            {!habit.isActive && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                Paused
              </span>
            )}
            {habit.isActive && isFuture && (
              <span className="px-2 py-0.5 rounded-md bg-sky-500/12 text-sky-600 dark:text-sky-400 text-[10px] font-bold">
                Upcoming
              </span>
            )}
            {habit.isActive && isPast && !isChecked && !isWeekly && (
              <span className="px-2 py-0.5 rounded-md bg-rose-500/12 text-rose-600 dark:text-rose-400 text-[10px] font-bold">
                Missed
              </span>
            )}
          </div>
          {habit.description && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              {habit.description}
            </p>
          )}
        </div>
      </div>

      <div className="hidden md:flex items-center gap-1 shrink-0">
        {last7DateKeys.map((dateKey) => {
          const done = habit.checkedDates.includes(dateKey);
          return (
            <span
              key={dateKey}
              title={`${getShortDayLabel(dateKey)} (${dateKey})`}
              className={`h-2.5 w-2.5 rounded-full ${
                dateKey === selectedDate
                  ? "ring-2 ring-offset-1 ring-indigo-500 dark:ring-offset-zinc-900"
                  : ""
              }`}
              style={{ backgroundColor: done ? color : undefined }}
            >
              {!done && (
                <span className="block h-full w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
              )}
            </span>
          );
        })}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400 text-xs font-bold">
          <Flame className="h-3.5 w-3.5" />
          {habit.currentStreak}
          {streakUnit}
        </span>
        <HabitCardActions
          habit={habit}
          onEdit={onEdit}
          onToggleActive={onToggleActive}
          onDelete={onDelete}
        />
      </div>
    </motion.article>
  );
}
