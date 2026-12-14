"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  connectNotificationSocket,
  disconnectNotificationSocket,
  getAuthToken,
} from "@/lib/socket";
import {
  isHabitNotification,
  isHabitReminderType,
  isHabitStreakBrokenType,
  mapApiNotification,
} from "@/services/notification";
import { mapApiTaskToKanban } from "@/services/task";
import {
  CALENDAR_DAY_QUERY_KEY,
  CALENDAR_MONTH_QUERY_KEY,
} from "@/hooks/queries/use-calendar-query";
import {
  HABIT_DASHBOARD_QUERY_KEY,
  HABIT_LOGS_QUERY_KEY,
  HABIT_STATISTICS_QUERY_KEY,
} from "@/hooks/queries/use-habit-logs-query";
import { HABITS_QUERY_KEY } from "@/hooks/queries/use-habits-query";
import {
  MARK_NOTIFICATION_UNREAD_MUTATION_KEY,
  NOTIFICATIONS_QUERY_KEY,
} from "@/hooks/queries/use-notifications-query";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { deadlinesStore } from "@/store/deadlines-store";
import type {
  ApiNotification,
  CheckDeadlinesData,
  PaginatedNotificationsResult,
  SocketNotificationUpdatedPayload,
  SocketUnreadCountPayload,
} from "@/types/notification";

let hasEmittedInitialCheck = false;

function isPaginatedNotifications(
  value: unknown
): value is PaginatedNotificationsResult {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PaginatedNotificationsResult>;
  return (
    Array.isArray(candidate.items) &&
    Boolean(candidate.pagination) &&
    typeof candidate.pagination === "object"
  );
}

export function useNotificationSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { user } = useAuthStore();

  useEffect(() => {
    const token = getAuthToken();

    if (!token) {
      hasEmittedInitialCheck = false;
      disconnectNotificationSocket();
      deadlinesStore.clear();
      return;
    }

    const socket = connectNotificationSocket(token);

    const handleConnect = () => {
      if (!hasEmittedInitialCheck) {
        hasEmittedInitialCheck = true;
        socket.emit("tasks:check-deadlines");
      }
    };

    const isMarkingUnreadInFlight = () =>
      queryClient.isMutating({
        mutationKey: MARK_NOTIFICATION_UNREAD_MUTATION_KEY,
      }) > 0;

    const handleUnreadCount = (payload?: SocketUnreadCountPayload) => {
      if (typeof payload?.unreadCount !== "number") return;
      if (isMarkingUnreadInFlight()) return;
      queryClient.setQueryData<number>(
        [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
        Math.max(0, payload.unreadCount)
      );
    };

    const handleNewNotification = (raw: ApiNotification) => {
      if (!raw || !raw._id) return;
      const item = mapApiNotification(raw);

      if (item.type === "OVERDUE" || isHabitStreakBrokenType(item.type)) {
        toast.error(item.title, { description: item.message });
      } else if (
        item.type === "APPROACHING" ||
        isHabitReminderType(item.type)
      ) {
        toast.warning(item.title, { description: item.message });
      } else {
        toast.info(item.title, { description: item.message });
      }

      if (isHabitNotification(item)) {
        queryClient.invalidateQueries({ queryKey: HABITS_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: HABIT_LOGS_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: HABIT_STATISTICS_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: HABIT_DASHBOARD_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
      }

      // Prepend into page 1 of cached notifications queries
      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!isPaginatedNotifications(prev) || prev.pagination.page !== 1) {
            return prev;
          }
          const exists = prev.items.some((n) => n.id === item.id);
          if (exists) return prev;
          const total = prev.pagination.total + 1;
          const limit = prev.pagination.limit;
          return {
            items: [item, ...prev.items].slice(0, limit),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / limit)),
            },
          };
        }
      );

      if (!item.isRead) {
        queryClient.setQueryData<number>(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          (prev) => (typeof prev === "number" ? prev + 1 : 1)
        );
      }
    };

    const handleTaskDeadlines = (payload?: Partial<CheckDeadlinesData>) => {
      const overdue = Array.isArray(payload?.overdue)
        ? payload.overdue.map(mapApiTaskToKanban)
        : [];
      const approaching = Array.isArray(payload?.approaching)
        ? payload.approaching.map(mapApiTaskToKanban)
        : [];
      deadlinesStore.setDeadlines(overdue, approaching);
    };

    const handleNotificationUpdated = (
      payload?: SocketNotificationUpdatedPayload
    ) => {
      if (!payload) {
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
        return;
      }

      const isBulkReadAll =
        payload.allRead === true ||
        payload.action === "read_all" ||
        payload.type === "READ_ALL";

      if (isBulkReadAll) {
        queryClient.setQueriesData<PaginatedNotificationsResult>(
          { queryKey: NOTIFICATIONS_QUERY_KEY },
          (prev) => {
            if (!isPaginatedNotifications(prev)) return prev;
            return {
              ...prev,
              items: prev.items.map((n) => ({ ...n, isRead: true })),
            };
          }
        );
        queryClient.setQueryData<number>(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          0
        );
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
        return;
      }

      const targetId =
        payload.notification?._id ||
        payload._id ||
        payload.id ||
        payload.notificationId;
      const nextStatus = (
        payload.notification?.status ||
        payload.status ||
        ""
      ).toUpperCase();
      const nextIsRead =
        typeof payload.notification?.isRead === "boolean"
          ? payload.notification.isRead
          : typeof payload.isRead === "boolean"
            ? payload.isRead
            : undefined;

      if (targetId) {
        queryClient.setQueriesData<PaginatedNotificationsResult>(
          { queryKey: NOTIFICATIONS_QUERY_KEY },
          (prev) => {
            if (!isPaginatedNotifications(prev)) return prev;
            if (nextStatus === "DELETED" || payload.action === "deleted") {
              const hasTarget = prev.items.some((n) => n.id === targetId);
              if (!hasTarget) return prev;
              const total = Math.max(0, prev.pagination.total - 1);
              return {
                items: prev.items.filter((n) => n.id !== targetId),
                pagination: {
                  ...prev.pagination,
                  total,
                  pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
                },
              };
            }
            if (typeof nextIsRead === "boolean") {
              return {
                ...prev,
                items: prev.items.map((n) =>
                  n.id === targetId ? { ...n, isRead: nextIsRead } : n
                ),
              };
            }
            return prev;
          }
        );
      }

      if (typeof payload.unreadCount === "number" && !isMarkingUnreadInFlight()) {
        queryClient.setQueryData<number>(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          Math.max(0, payload.unreadCount)
        );
      }

      if (!isMarkingUnreadInFlight()) {
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      }
    };

    socket.on("connect", handleConnect);
    socket.on("notification:unread_count", handleUnreadCount);
    socket.on("notification:new", handleNewNotification);
    socket.on("tasks:deadlines", handleTaskDeadlines);
    socket.on("notification:updated", handleNotificationUpdated);

    if (socket.connected && !hasEmittedInitialCheck) {
      hasEmittedInitialCheck = true;
      socket.emit("tasks:check-deadlines");
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("notification:unread_count", handleUnreadCount);
      socket.off("notification:new", handleNewNotification);
      socket.off("tasks:deadlines", handleTaskDeadlines);
      socket.off("notification:updated", handleNotificationUpdated);
    };
  }, [queryClient, pathname, user?._id]);
}
