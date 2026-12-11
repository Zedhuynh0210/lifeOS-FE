import {
  isHabitNotification,
  isHabitReminderType,
  isHabitStreakBrokenType,
} from "@/services/notification";
import type { ApiNotificationType } from "@/types/notification";

export type NotificationIconKind =
  | "overdue"
  | "approaching"
  | "streak-broken"
  | "habit-reminder"
  | "default";

export interface NotificationRowStyle {
  label?: string;
  unreadRow: string;
  readRow: string;
  iconBox: string;
  titleColor: string;
  badge: string;
  dot: string;
}

export interface NotificationDetailTheme {
  label: string;
  topBar: string;
  iconBox: string;
  badge: string;
  messageBox: string;
}

export function getNotificationIconKind(
  type: ApiNotificationType,
  habitId?: string
): NotificationIconKind {
  const normalized = (type || "").toUpperCase();
  if (normalized === "OVERDUE") return "overdue";
  if (normalized === "APPROACHING") return "approaching";
  if (isHabitStreakBrokenType(normalized)) return "streak-broken";
  if (
    isHabitReminderType(normalized) ||
    isHabitNotification({ habitId, type: normalized })
  ) {
    return "habit-reminder";
  }
  return "default";
}

export function getNotificationRowStyle(
  type: ApiNotificationType,
  habitId?: string
): NotificationRowStyle {
  const kind = getNotificationIconKind(type, habitId);

  if (kind === "overdue" || kind === "streak-broken") {
    return {
      label: kind === "streak-broken" ? "Streak Broken" : "Overdue",
      unreadRow:
        "border-red-200/80 dark:border-red-500/25 bg-red-50/80 dark:bg-red-500/10 hover:bg-red-100/70 dark:hover:bg-red-500/15",
      readRow:
        "border-red-200/40 dark:border-red-500/15 bg-red-50/30 dark:bg-red-500/[0.04] opacity-70 hover:opacity-100",
      iconBox:
        "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25",
      titleColor: "text-red-700 dark:text-red-300",
      badge:
        "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25",
      dot: "bg-red-500",
    };
  }

  if (kind === "approaching" || kind === "habit-reminder") {
    return {
      label: kind === "habit-reminder" ? "Habit Reminder" : "Approaching",
      unreadRow:
        "border-amber-200/80 dark:border-amber-500/25 bg-amber-50/80 dark:bg-amber-500/10 hover:bg-amber-100/70 dark:hover:bg-amber-500/15",
      readRow:
        "border-amber-200/40 dark:border-amber-500/15 bg-amber-50/30 dark:bg-amber-500/[0.04] opacity-70 hover:opacity-100",
      iconBox:
        "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25",
      titleColor: "text-amber-800 dark:text-amber-300",
      badge:
        "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25",
      dot: "bg-amber-500",
    };
  }

  return {
    unreadRow:
      "border-indigo-200/60 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/[0.06] hover:bg-indigo-50 dark:hover:bg-indigo-500/12",
    readRow:
      "border-transparent opacity-65 hover:opacity-100 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/70",
    iconBox:
      "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
    titleColor: "text-zinc-900 dark:text-zinc-100",
    badge:
      "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
    dot: "bg-indigo-600 dark:bg-indigo-400",
  };
}

export function getNotificationDetailTheme(
  type: ApiNotificationType,
  habitId?: string
): NotificationDetailTheme {
  const kind = getNotificationIconKind(type, habitId);
  const normalized = (type || "").toUpperCase();

  if (kind === "overdue" || kind === "streak-broken") {
    return {
      label: kind === "streak-broken" ? "Streak Broken" : "Overdue",
      topBar: "from-red-500 via-rose-500 to-orange-500",
      iconBox: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25",
      badge: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25",
      messageBox:
        "bg-red-50/70 dark:bg-red-500/10 border-red-200/80 dark:border-red-500/25",
    };
  }

  if (kind === "approaching" || kind === "habit-reminder") {
    return {
      label: kind === "habit-reminder" ? "Habit Reminder" : "Approaching",
      topBar: "from-amber-500 via-yellow-500 to-orange-500",
      iconBox:
        "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
      badge:
        "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25",
      messageBox:
        "bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/25",
    };
  }

  return {
    label: normalized || "Notification",
    topBar: "from-indigo-500 via-violet-500 to-emerald-500",
    iconBox:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    badge:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    messageBox:
      "bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200/80 dark:border-zinc-800/80",
  };
}
