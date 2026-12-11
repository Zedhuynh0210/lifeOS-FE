"use client";

import {
  AlertTriangle,
  BellRing,
  Clock,
  Flame,
  Loader2,
  Mail,
  Trash2,
} from "lucide-react";
import {
  getNotificationIconKind,
  getNotificationRowStyle,
} from "@/components/navbar/notification-alert-styles";
import { formatNotificationTime } from "@/hooks/navbar/use-notifications-dropdown";
import type { ApiNotificationType, NotificationItem } from "@/types/notification";

function NotificationTypeIcon({
  type,
  habitId,
}: {
  type: ApiNotificationType;
  habitId?: string;
}) {
  const kind = getNotificationIconKind(type, habitId);
  if (kind === "overdue") return <AlertTriangle className="h-4 w-4" />;
  if (kind === "approaching") return <Clock className="h-4 w-4" />;
  if (kind === "streak-broken" || kind === "habit-reminder") {
    return <Flame className="h-4 w-4" />;
  }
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
  const style = getNotificationRowStyle(item.type, item.habitId);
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
          <NotificationTypeIcon type={item.type} habitId={item.habitId} />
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
