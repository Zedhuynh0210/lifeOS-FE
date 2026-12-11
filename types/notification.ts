import type { PaginationMeta } from "@/components/ui/pagination";
import type { ApiTask } from "@/types/task";

export type ApiNotificationType =
  | "APPROACHING"
  | "OVERDUE"
  | "REMINDER"
  | "HABIT_REMINDER"
  | "HABIT_STREAK_BROKEN"
  | "STREAK_BROKEN"
  | "SYSTEM"
  | string;

export interface ApiNotification {
  _id: string;
  userId: string;
  taskId?: string;
  habitId?: string;
  title: string;
  message: string;
  type: ApiNotificationType;
  isRead: boolean;
  status: string;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface GetNotificationsParams {
  isRead?: boolean;
  page?: number;
  limit?: number;
}

export interface GetNotificationsResponse {
  success: boolean;
  data: ApiNotification[];
  pagination?: PaginationMeta;
  message?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  taskId?: string;
  habitId?: string;
  title: string;
  message: string;
  type: ApiNotificationType;
  isRead: boolean;
  status: string;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  href: string;
}

export interface PaginatedNotificationsResult {
  items: NotificationItem[];
  pagination: PaginationMeta;
}

export interface CheckDeadlinesData {
  overdue: ApiTask[];
  approaching: ApiTask[];
}

export interface CheckDeadlinesResponse {
  success: boolean;
  data?: CheckDeadlinesData;
  message?: string;
}

export interface MarkAllNotificationsReadResponse {
  success: boolean;
  message?: string;
  data?: {
    modifiedCount?: number;
  };
}

export interface MarkNotificationReadResponse {
  success?: boolean;
  data?: ApiNotification;
  message?: string;
}

export interface MarkNotificationUnreadResponse {
  success?: boolean;
  data?: ApiNotification;
  message?: string;
}

export interface DeleteNotificationResponse {
  success?: boolean;
  data?: ApiNotification;
  message?: string;
}

export interface RestoreNotificationResponse {
  success?: boolean;
  data?: ApiNotification;
  message?: string;
}

export interface SocketUnreadCountPayload {
  unreadCount: number;
}

export interface SocketNotificationUpdatedPayload {
  _id?: string;
  id?: string;
  notificationId?: string;
  notification?: ApiNotification;
  isRead?: boolean;
  status?: string;
  allRead?: boolean;
  action?: string;
  type?: string;
  unreadCount?: number;
}
