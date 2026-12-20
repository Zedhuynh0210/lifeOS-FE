import apiClient from "@/lib/axios";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import type {
  ApiNotification,
  CheckDeadlinesData,
  CheckDeadlinesResponse,
  DeleteNotificationResponse,
  GetNotificationsParams,
  GetNotificationsResponse,
  MarkAllNotificationsReadResponse,
  MarkNotificationReadResponse,
  MarkNotificationUnreadResponse,
  NotificationItem,
  PaginatedNotificationsResult,
  RestoreNotificationResponse,
} from "@/types/notification";

export function isHabitStreakBrokenType(type?: string): boolean {
  const normalized = (type || "").toUpperCase();
  return normalized.includes("STREAK") || normalized.includes("BROKEN");
}

export function isHabitReminderType(type?: string): boolean {
  const normalized = (type || "").toUpperCase();
  return (
    (normalized.includes("HABIT") && !isHabitStreakBrokenType(normalized)) ||
    normalized === "REMINDER"
  );
}

export function isHabitNotification(item: {
  habitId?: string;
  type?: string;
}): boolean {
  const normalized = (item.type || "").toUpperCase();
  return (
    Boolean(item.habitId) ||
    normalized.includes("HABIT") ||
    normalized.includes("STREAK")
  );
}

export function mapApiNotification(item: ApiNotification): NotificationItem {
  const normalizedType = (item.type || "SYSTEM").toUpperCase();
  const isHabit = isHabitNotification({
    habitId: item.habitId,
    type: normalizedType,
  });

  const isPayment =
    normalizedType === "PAYMENT" || normalizedType.includes("SUBSCRIPTION");

  return {
    id: item._id,
    userId: item.userId,
    taskId: item.taskId,
    habitId: item.habitId,
    title: item.title,
    message: item.message,
    type: normalizedType,
    isRead: Boolean(item.isRead),
    status: item.status || "ACTIVE",
    deletedAt: item.deletedAt ?? null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    href: isPayment
      ? "/billing"
      : isHabit
        ? "/habits"
        : item.taskId
          ? "/tasks"
          : "/dashboard",
  };
}

export const notificationService = {
  async getNotifications(
    params?: GetNotificationsParams
  ): Promise<PaginatedNotificationsResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const queryParams: Record<string, string | number> = { page, limit };

    if (typeof params?.isRead === "boolean") {
      queryParams.isRead = String(params.isRead);
    }

    const response = await apiClient.get<
      GetNotificationsResponse | ApiNotification[]
    >("notifications", { params: queryParams });

    const payload = response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const items = rawList
      .filter(
        (n) => (n.status || "").toUpperCase() !== "DELETED" && !n.deletedAt
      )
      .map(mapApiNotification);

    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async getDeletedNotifications(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedNotificationsResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const response = await apiClient.get<
      GetNotificationsResponse | ApiNotification[]
    >("notifications", {
      params: { status: "DELETED", page, limit },
    });

    const payload = response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const items = rawList
      .filter(
        (n) => (n.status || "").toUpperCase() === "DELETED" || Boolean(n.deletedAt)
      )
      .map(mapApiNotification);

    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async checkTaskDeadlines(): Promise<CheckDeadlinesData> {
    const response = await apiClient.post<CheckDeadlinesResponse>(
      "tasks/check-deadlines"
    );
    const resData = response.data;
    if (resData && resData.success === false) {
      throw new Error(resData.message || "Failed to check task deadlines");
    }
    return {
      overdue: Array.isArray(resData?.data?.overdue) ? resData.data.overdue : [],
      approaching: Array.isArray(resData?.data?.approaching)
        ? resData.data.approaching
        : [],
    };
  },

  async markAllAsRead(): Promise<MarkAllNotificationsReadResponse> {
    const response = await apiClient.put<MarkAllNotificationsReadResponse>(
      "notifications/read-all"
    );
    const resData = response.data;
    if (resData && resData.success === false) {
      throw new Error(resData.message || "Failed to mark all notifications as read");
    }
    return resData;
  },

  async markAsRead(id: string): Promise<NotificationItem | null> {
    const response = await apiClient.put<
      MarkNotificationReadResponse | ApiNotification
    >(`notifications/${encodeURIComponent(id)}/read`);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to mark notification as read");
      }
      return resData.data?._id ? mapApiNotification(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiNotification(resData as ApiNotification);
    }

    return null;
  },

  async markAsUnread(id: string): Promise<NotificationItem | null> {
    const response = await apiClient.put<
      MarkNotificationUnreadResponse | ApiNotification
    >(`notifications/${encodeURIComponent(id)}/unread`);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(
          resData.message || "Failed to mark notification as unread"
        );
      }
      return resData.data?._id ? mapApiNotification(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiNotification(resData as ApiNotification);
    }

    return null;
  },

  async deleteNotification(id: string): Promise<void> {
    const response = await apiClient.delete<DeleteNotificationResponse>(
      `notifications/${encodeURIComponent(id)}`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(resData.message || "Failed to delete notification");
    }
  },

  async restoreNotification(id: string): Promise<NotificationItem | null> {
    const response = await apiClient.patch<
      RestoreNotificationResponse | ApiNotification
    >(`notifications/${encodeURIComponent(id)}/restore`);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to restore notification");
      }
      return resData.data?._id ? mapApiNotification(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiNotification(resData as ApiNotification);
    }

    return null;
  },
};
