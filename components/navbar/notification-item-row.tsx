"use client";

import {
  AlertTriangle,
  BellRing,
  Clock,
  Loader2,
  Mail,
  Trash2,
} from "lucide-react";
import { formatNotificationTime } from "@/hooks/navbar/use-notifications-dropdown";
import type { ApiNotificationType, NotificationItem } from "@/types/notification";

interface AlertStyle {
  label?: string;
  unreadRow: string;
  readRow: string;
  iconBox: string;
  titleColor: string;
  badge: string;
  dot: string;
}

function getAlertStyle(type: ApiNotificationType): AlertStyle {
  const normalized = (type || "").toUpperCase();

  if (normalized === "OVERDUE") {
    return {
      label: "Overdue",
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

  if (normalized === "APPROACHING") {
    return {
      label: "Approaching",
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

function NotificationTypeIcon({ type }: { type: ApiNotificationType }) {
  const normalized = (type || "").toUpperCase();
  if (normalized === "OVERDUE") return <AlertTriangle className="h-4 w-4" />;
  if (normalized === "APPROACHING") return <Clock className="h-4 w-4" />;
  return <BellRing className="h-4 w-4" />;
}

interface NotificationItemRowProps {
  item: NotificationItem;
  isRead: boolean;
  isMarkingUnread: boolean;
  isDeleting: boolean;
  onClick: (item: NotificationItem) => void;
  onMarkUnread: (item: NotificationItem) => void;
  onDelete: (item: NotificationItem) => void;
}

export default function NotificationItemRow({
  item,
  isRead,
  isMarkingUnread,
  isDeleting,
  onClick,
  onMarkUnread,
  onDelete,
}: NotificationItemRowProps) {
  const style = getAlertStyle(item.type);
  const timeLabel = formatNotificationTime(item.createdAt);

  return (
    <li className="group/notif relative">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onClick(item)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick(item);
          }
        }}
        className={`w-full flex items-start gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
          isRead ? style.readRow : style.unreadRow
        }`}
      >
        <div className={`p-2 rounded-lg shrink-0 ${style.iconBox}`}>
          <NotificationTypeIcon type={item.type} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className={`text-xs font-bold truncate ${style.titleColor}`}>
                {item.title}
              </p>
              {style.label && (
                <span
                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider shrink-0 ${style.badge}`}
                >
                  {style.label}
                </span>
              )}
            </div>
            {timeLabel && (
              <span className="text-[10px] font-medium text-zinc-400 shrink-0">
                {timeLabel}
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-0.5 leading-relaxed">
            {item.message}
          </p>
        </div>

        <div className="flex flex-col items-center gap-1.5 shrink-0">
          {!isRead ? (
            <span className={`w-2 h-2 rounded-full mt-1 ${style.dot}`} />
          ) : (
            <button
              type="button"
              disabled={isMarkingUnread || isDeleting}
              onClick={(e) => {
                e.stopPropagation();
                onMarkUnread(item);
              }}
              aria-label="Mark as unread"
              title="Mark as unread"
              className="p-1 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 opacity-70 sm:opacity-0 sm:group-hover/notif:opacity-100 focus:opacity-100 transition-all cursor-pointer disabled:opacity-50"
            >
              {isMarkingUnread ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Mail className="h-3.5 w-3.5" />
              )}
            </button>
          )}
          <button
            type="button"
            disabled={isDeleting || isMarkingUnread}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item);
            }}
            aria-label="Delete notification"
            title="Delete notification"
            className="p-1 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 opacity-70 sm:opacity-0 sm:group-hover/notif:opacity-100 focus:opacity-100 transition-all cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </li>
  );
}
