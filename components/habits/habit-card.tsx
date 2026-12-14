"use client";

import { motion } from "framer-motion";
import { Check, Clock, Flame } from "lucide-react";
import HabitCardActions from "@/components/habits/habit-card-actions";
import HabitCheckInButton from "@/components/habits/habit-checkin-button";
import HabitIcon from "@/components/habits/habit-icon";
import HabitListRow from "@/components/habits/habit-list-row";
import { getShortDayLabel } from "@/hooks/habits/habit-mock-data";
import { formatVnDateTime } from "@/lib/date";
import type {
  HabitDateMode,
  HabitItem,
  HabitsDisplayMode,
} from "@/types/habit";

interface HabitCardProps {
  habit: HabitItem;
  selectedDate: string;
  dateMode: HabitDateMode;
  last7DateKeys: string[];
  displayMode: HabitsDisplayMode;
  isCheckingIn: boolean;
  onToggleCheckIn: (habit: HabitItem) => void;
  onViewDetail: (habit: HabitItem) => void;
  onEdit: (habit: HabitItem) => void;
  onToggleActive: (habit: HabitItem) => void;
  onDelete: (habit: HabitItem) => void;
}

export default function HabitCard(props: HabitCardProps) {
  const {
    habit,
    selectedDate,
    dateMode,
    last7DateKeys,
    displayMode,
    isCheckingIn,
    onToggleCheckIn,
    onViewDetail,
    onEdit,
    onToggleActive,
    onDelete,
  } = props;

  if (displayMode === "list") {
    return (
      <HabitListRow
        habit={habit}
        selectedDate={selectedDate}
        dateMode={dateMode}
        last7DateKeys={last7DateKeys}
        isCheckingIn={isCheckingIn}
        onToggleCheckIn={onToggleCheckIn}
        onViewDetail={onViewDetail}
        onEdit={onEdit}
        onToggleActive={onToggleActive}
        onDelete={onDelete}
      />
    );
  }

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
  const showProgress = isMultiDaily || isWeekly;
  const displayCount = isFuture ? 0 : habit.checkinCount;
  const progressPct = showProgress
    ? Math.min(100, Math.round((displayCount / habit.targetCount) * 100))
    : 0;
  const isTargetMet = isWeekly ? isWeeklyDone : isChecked;
  const streakUnit = isWeekly ? "w" : "d";
  const checkedTimeLabel = isChecked ? formatVnDateTime(habit.checkedInAt) : null;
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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      role="button"
      tabIndex={0}
      onClick={() => onViewDetail(habit)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onViewDetail(habit);
        }
      }}
      className={`group relative overflow-hidden rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
        !habit.isActive
          ? "opacity-65 border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40"
          : isChecked
            ? "border-emerald-500/35 bg-white dark:bg-zinc-900/80 shadow-xs"
            : "border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 hover:border-indigo-500/40 hover:shadow-md"
      }`}
    >
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: habit.isActive ? color : "#71717a" }}
      />

      {/* Top Row: Icon + Title + Check-in */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
            style={{
              backgroundColor: `${color}16`,
              borderColor: `${color}35`,
              color,
            }}
          >
            <HabitIcon icon={habit.icon} alt={habit.name} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3
              className={`text-sm font-extrabold leading-snug break-words transition-colors ${
                isChecked
                  ? "text-zinc-500 dark:text-zinc-400 line-through"
                  : "text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
              }`}
            >
              {habit.name}
            </h3>
            <div className="flex items-center gap-1.5 flex-wrap mt-1">
              <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                {freqLabel}
              </span>
              {!habit.isActive && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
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
              {!isWeekly && isChecked && habit.isActive && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                  Completed
                </span>
              )}
            </div>
          </div>
        </div>

        <HabitCheckInButton
          habitName={habit.name}
          color={color}
          size="md"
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
      </div>

      {habit.description && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-2">
          {habit.description}
        </p>
      )}

      {showProgress && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-zinc-500 dark:text-zinc-400">
              {isWeekly ? "This week" : "Progress"}
            </span>
            <span style={{ color: isTargetMet ? "#10b981" : color }}>
              {displayCount} / {habit.targetCount}
              {isWeekly ? " this week" : ""}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: isTargetMet ? "#10b981" : color,
              }}
            />
          </div>
        </div>
      )}

      {checkedTimeLabel && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
          <Clock className="h-3 w-3" />
          Checked in {checkedTimeLabel}
        </span>
      )}

      {/* 7-Day Mini Heatmap */}
      <div className="grid grid-cols-7 gap-1.5 pt-1">
        {last7DateKeys.map((dateKey) => {
          const done = habit.checkedDates.includes(dateKey);
          const isCurrent = dateKey === selectedDate;
          return (
            <div key={dateKey} className="flex flex-col items-center gap-1">
              <div
                title={`${getShortDayLabel(dateKey)} (${dateKey})`}
                className={`h-6 w-full rounded-lg border flex items-center justify-center transition-all ${
                  isCurrent
                    ? "ring-2 ring-indigo-500/50 border-indigo-500/50"
                    : "border-transparent"
                } ${
                  done
                    ? "text-white"
                    : "bg-zinc-100 dark:bg-zinc-800/80 text-transparent"
                }`}
                style={done ? { backgroundColor: color } : undefined}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span
                className={`text-[9px] font-bold ${
                  isCurrent
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {getShortDayLabel(dateKey).slice(0, 2)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer: Streak + Actions */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400 text-xs font-extrabold">
            <Flame className="h-3.5 w-3.5" />
            {habit.currentStreak}
            {streakUnit}
          </span>
          <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            Best {habit.longestStreak}
            {streakUnit}
          </span>
        </div>

        <HabitCardActions
          habit={habit}
          onEdit={onEdit}
          onToggleActive={onToggleActive}
          onDelete={onDelete}
          revealOnHover
        />
      </div>
    </motion.article>
  );
}
