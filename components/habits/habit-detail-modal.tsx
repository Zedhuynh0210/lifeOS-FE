"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Calendar,
  Check,
  Flame,
  Loader2,
  Lock,
  Pencil,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import HabitIcon from "@/components/habits/habit-icon";
import HabitMiniCalendar from "@/components/habits/habit-mini-calendar";
import type { HabitDateMode, HabitItem } from "@/types/habit";

interface HabitDetailModalProps {
  habit: HabitItem | null;
  selectedDate: string;
  todayKey: string;
  dateMode: HabitDateMode;
  isCheckingIn: boolean;
  onClose: () => void;
  onToggleCheckIn: (habit: HabitItem) => void;
  onToggleCheckInForDate: (habit: HabitItem, dateKey: string) => void;
  onEdit: (habit: HabitItem) => void;
}

export default function HabitDetailModal({
  habit,
  selectedDate,
  todayKey,
  dateMode,
  isCheckingIn,
  onClose,
  onToggleCheckIn,
  onToggleCheckInForDate,
  onEdit,
}: HabitDetailModalProps) {
  useEffect(() => {
    if (!habit) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [habit, onClose]);

  const color = habit?.color || "#6366f1";
  const isFuture = dateMode === "future";
  const isPast = dateMode === "past";
  const isChecked = Boolean(habit) && !isFuture && habit!.isCheckedIn;
  const isMultiDaily =
    Boolean(habit) && habit!.frequency === "DAILY" && habit!.targetCount > 1;
  const displayCount = !habit || isFuture ? 0 : habit.checkinCount;
  const progressPct =
    habit && isMultiDaily
      ? Math.min(100, Math.round((displayCount / habit.targetCount) * 100))
      : 0;
  const totalCheckIns = habit ? habit.checkedDates.length : 0;

  return (
    <AnimatePresence>
      {habit && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Habit details"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: color }} />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
                  style={{
                    backgroundColor: `${color}18`,
                    borderColor: `${color}35`,
                    color,
                  }}
                >
                  <HabitIcon icon={habit.icon} alt={habit.name} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white break-words">
                    {habit.name}
                  </h2>
                  {habit.description && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      {habit.description}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-5">
              {/* 3 Metric Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 text-center">
                  <Flame className="h-4 w-4 text-amber-500 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {habit.currentStreak}d
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Current Streak
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 text-center">
                  <Award className="h-4 w-4 text-indigo-500 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {habit.longestStreak}d
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Longest Streak
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 text-center">
                  <Calendar className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
                  <p className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {totalCheckIns}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Total Check-ins
                  </p>
                </div>
              </div>

              {isMultiDaily && (
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-zinc-600 dark:text-zinc-300">
                      Daily Target Progress
                    </span>
                    <span style={{ color: isChecked ? "#10b981" : color }}>
                      {displayCount} / {habit.targetCount} ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-200/80 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: isChecked ? "#10b981" : color,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Per-Habit Monthly Mini-Calendar */}
              <HabitMiniCalendar
                key={`${habit.id}-${selectedDate}`}
                habit={habit}
                selectedDate={selectedDate}
                todayKey={todayKey}
                isCheckingIn={isCheckingIn}
                onToggleDate={onToggleCheckInForDate}
              />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-2 px-6 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onEdit(habit)}
                className="h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Habit
              </Button>
              <div className="flex items-center gap-2">
                {habit.isActive && (
                  <Button
                    type="button"
                    disabled={isFuture || isChecked || isCheckingIn}
                    onClick={() => onToggleCheckIn(habit)}
                    className="h-9 px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: isFuture
                        ? "#71717a"
                        : isChecked
                          ? "#10b981"
                          : color,
                    }}
                  >
                    {isCheckingIn ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Checking in...
                      </>
                    ) : isFuture ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Upcoming
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                        {isChecked
                          ? "Checked In"
                          : isMultiDaily
                            ? `+1 (${displayCount}/${habit.targetCount})`
                            : isPast
                              ? "Log Retroactively"
                              : "Check In"}
                      </>
                    )}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
