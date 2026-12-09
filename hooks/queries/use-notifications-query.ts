"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import { getCookie } from "@/lib/cookies";
import { notificationService } from "@/services/notification";
import {
  DELETED_NOTIFICATIONS_QUERY_KEY,
  MARK_NOTIFICATION_UNREAD_MUTATION_KEY,
  NOTIFICATIONS_QUERY_KEY,
  UNREAD_COUNT_QUERY_KEY,
  adjustUnreadCount,
  removeNotificationFromCache,
  restoreNotificationCaches,
  snapshotNotificationCaches,
} from "@/hooks/queries/notification-cache-helpers";
import type {
  GetNotificationsParams,
  PaginatedNotificationsResult,
} from "@/types/notification";

export {
  DELETED_NOTIFICATIONS_QUERY_KEY,
  MARK_NOTIFICATION_UNREAD_MUTATION_KEY,
  NOTIFICATIONS_QUERY_KEY,
};

export function useNotificationsQuery(params?: GetNotificationsParams) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  const page = params?.page ?? 1;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const isRead = params?.isRead;

  return useQuery<PaginatedNotificationsResult>({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, { isRead, page, limit }],
    queryFn: () =>
      notificationService.getNotifications({ isRead, page, limit }),
    enabled: !!token,
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });
}

export function useUnreadNotificationsCountQuery() {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<number>({
    queryKey: UNREAD_COUNT_QUERY_KEY,
    queryFn: async () => {
      const result = await notificationService.getNotifications({
        isRead: false,
        page: 1,
        limit: 1,
      });
      return result.pagination.total;
    },
    enabled: !!token,
    staleTime: 1000 * 60,
  });
}

export function useDeletedNotificationsQuery(
  page = 1,
  limit = DEFAULT_PAGE_LIMIT
) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<PaginatedNotificationsResult>({
    queryKey: [...DELETED_NOTIFICATIONS_QUERY_KEY, { page, limit }],
    queryFn: () => notificationService.getDeletedNotifications({ page, limit }),
    enabled: !!token,
    staleTime: 1000 * 60 * 2,
    placeholderData: keepPreviousData,
  });
}

export function useCheckTaskDeadlinesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.checkTaskDeadlines(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onMutate: async () => {
      const snapshot = await snapshotNotificationCaches(queryClient);
      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) =>
          prev && Array.isArray(prev.items)
            ? { ...prev, items: prev.items.map((n) => ({ ...n, isRead: true })) }
            : prev
      );
      queryClient.setQueryData<number>(UNREAD_COUNT_QUERY_KEY, 0);
      return snapshot;
    },
    onError: (_err, _vars, context) =>
      restoreNotificationCaches(queryClient, context),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onMutate: async (id: string) => {
      const snapshot = await snapshotNotificationCaches(queryClient);
      let wasUnread = false;

      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!prev || !Array.isArray(prev.items)) return prev;
          return {
            ...prev,
            items: prev.items.map((n) => {
              if (n.id === id) {
                if (!n.isRead) wasUnread = true;
                return { ...n, isRead: true };
              }
              return n;
            }),
          };
        }
      );

      if (wasUnread) adjustUnreadCount(queryClient, -1);
      return snapshot;
    },
    onError: (_err, _id, context) =>
      restoreNotificationCaches(queryClient, context),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}

export function useMarkNotificationUnreadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MARK_NOTIFICATION_UNREAD_MUTATION_KEY,
    mutationFn: (id: string) => notificationService.markAsUnread(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      let wasRead = false;

      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!prev || !Array.isArray(prev.items)) return prev;
          return {
            ...prev,
            items: prev.items.map((n) => {
              if (n.id === id) {
                if (n.isRead) wasRead = true;
                return { ...n, isRead: false };
              }
              return n;
            }),
          };
        }
      );

      if (wasRead) adjustUnreadCount(queryClient, 1);
      return { wasRead };
    },
    onError: (_err, id, context) => {
      if (!context?.wasRead) return;
      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) =>
          prev && Array.isArray(prev.items)
            ? {
                ...prev,
                items: prev.items.map((n) =>
                  n.id === id ? { ...n, isRead: true } : n
                ),
              }
            : prev
      );
      adjustUnreadCount(queryClient, -1);
    },
    onSettled: () => {
      if (
        queryClient.isMutating({
          mutationKey: MARK_NOTIFICATION_UNREAD_MUTATION_KEY,
        }) <= 1
      ) {
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      }
    },
  });
}

export function useDeleteNotificationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.deleteNotification(id),
    onMutate: async (id: string) => {
      const snapshot = await snapshotNotificationCaches(queryClient);
      const wasUnread = removeNotificationFromCache(
        queryClient,
        NOTIFICATIONS_QUERY_KEY,
        id
      );
      if (wasUnread) adjustUnreadCount(queryClient, -1);
      return snapshot;
    },
    onError: (_err, _id, context) =>
      restoreNotificationCaches(queryClient, context),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: DELETED_NOTIFICATIONS_QUERY_KEY,
      });
    },
  });
}

export function useRestoreNotificationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.restoreNotification(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({
        queryKey: DELETED_NOTIFICATIONS_QUERY_KEY,
      });
      const previousDeletedQueries =
        queryClient.getQueriesData<PaginatedNotificationsResult>({
          queryKey: DELETED_NOTIFICATIONS_QUERY_KEY,
        });
      removeNotificationFromCache(
        queryClient,
        DELETED_NOTIFICATIONS_QUERY_KEY,
        id
      );
      return { previousDeletedQueries };
    },
    onError: (_err, _id, context) => {
      context?.previousDeletedQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: DELETED_NOTIFICATIONS_QUERY_KEY,
      });
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}
