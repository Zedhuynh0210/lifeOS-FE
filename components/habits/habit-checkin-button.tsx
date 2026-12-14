"use client";

import { motion } from "framer-motion";
import { Check, Loader2, Lock } from "lucide-react";

interface HabitCheckInButtonProps {
  habitName: string;
  color: string;
  size?: "sm" | "md";
  isActive: boolean;
  isFuture: boolean;
  isPast: boolean;
  isChecked: boolean;
  isMultiDaily: boolean;
  displayCount: number;
  targetCount: number;
  completedTooltip?: string;
  isCheckingIn: boolean;
  onClick: () => void;
}

export default function HabitCheckInButton({
  habitName,
  color,
  size = "md",
  isActive,
  isFuture,
  isPast,
  isChecked,
  isMultiDaily,
  displayCount,
  targetCount,
  completedTooltip,
  isCheckingIn,
  onClick,
}: HabitCheckInButtonProps) {
  const isDisabled = isFuture || !isActive || isChecked || isCheckingIn;
  const sizeClass = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textClass = size === "sm" ? "text-[11px]" : "text-xs";

  return (
    <motion.button
      type="button"
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : { scale: 0.9 }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={
        isFuture
          ? `Locked future check-in for ${habitName}`
          : isChecked
            ? `${habitName} completed`
            : `Check in ${habitName}`
      }
      title={
        isFuture
          ? "Future date — check-in locked"
          : isChecked
            ? completedTooltip || "Completed for this day"
            : isMultiDaily
              ? `Log +1 (${displayCount}/${targetCount})`
              : isPast
                ? "Missed — click to check in retroactively"
                : "Click to check in"
      }
      className={`${sizeClass} rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
        isFuture
          ? "border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-100/70 dark:bg-zinc-900 text-zinc-400 cursor-not-allowed opacity-70"
          : !isActive
            ? "border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800/80 text-zinc-400 opacity-60 cursor-not-allowed"
            : isChecked
              ? "text-white shadow-sm cursor-default"
              : isMultiDaily
                ? `bg-white dark:bg-zinc-950/70 ${textClass} font-extrabold cursor-pointer hover:scale-105 disabled:opacity-60`
                : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950/60 hover:border-indigo-500 text-transparent hover:text-indigo-400 cursor-pointer disabled:opacity-60"
      }`}
      style={
        isActive && isChecked
          ? {
              backgroundColor: color,
              borderColor: color,
              boxShadow: size === "md" ? `0 4px 14px ${color}40` : undefined,
            }
          : isActive && !isFuture && isMultiDaily
            ? { borderColor: color, color }
            : undefined
      }
    >
      {isCheckingIn ? (
        <Loader2
          className={`${size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} text-indigo-500 animate-spin`}
        />
      ) : isFuture ? (
        <Lock className="h-3.5 w-3.5" />
      ) : isChecked ? (
        <Check className="h-4 w-4 stroke-[2.8]" />
      ) : isMultiDaily ? (
        <span>+1</span>
      ) : (
        <Check className="h-4 w-4 stroke-[2.8]" />
      )}
    </motion.button>
  );
}
