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
import type {
  GetNotificationsParams,
  PaginatedNotificationsResult,
} from "@/types/notification";

export const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const;
export const DELETED_NOTIFICATIONS_QUERY_KEY = ["deleted-notifications"] as const;
export const MARK_NOTIFICATION_UNREAD_MUTATION_KEY = [
  "notifications",
  "mark-unread",
] as const;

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
    queryKey: [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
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
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

      const previousLists =
        queryClient.getQueriesData<PaginatedNotificationsResult>({
          queryKey: NOTIFICATIONS_QUERY_KEY,
        });
      const previousUnreadCount = queryClient.getQueryData<number>([
        ...NOTIFICATIONS_QUERY_KEY,
        "unread-count",
      ]);

      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!prev || !Array.isArray(prev.items)) return prev;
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

      return { previousLists, previousUnreadCount };
    },
    onError: (_err, _vars, context) => {
      context?.previousLists?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      if (typeof context?.previousUnreadCount === "number") {
        queryClient.setQueryData(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          context.previousUnreadCount
        );
      }
    },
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
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

      const previousLists =
        queryClient.getQueriesData<PaginatedNotificationsResult>({
          queryKey: NOTIFICATIONS_QUERY_KEY,
        });
      const previousUnreadCount = queryClient.getQueryData<number>([
        ...NOTIFICATIONS_QUERY_KEY,
        "unread-count",
      ]);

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

      if (wasUnread) {
        queryClient.setQueryData<number>(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          (prev) => (typeof prev === "number" ? Math.max(0, prev - 1) : 0)
        );
      }

      return { previousLists, previousUnreadCount };
    },
    onError: (_err, _id, context) => {
      context?.previousLists?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      if (typeof context?.previousUnreadCount === "number") {
        queryClient.setQueryData(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          context.previousUnreadCount
        );
      }
    },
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

      if (wasRead) {
        queryClient.setQueryData<number>(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          (prev) => (typeof prev === "number" ? prev + 1 : 1)
        );
      }

      return { wasRead };
    },
    onError: (_err, id, context) => {
      if (!context?.wasRead) return;

      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!prev || !Array.isArray(prev.items)) return prev;
          return {
            ...prev,
            items: prev.items.map((n) =>
              n.id === id ? { ...n, isRead: true } : n
            ),
          };
        }
      );

      queryClient.setQueryData<number>(
        [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
        (prev) => (typeof prev === "number" ? Math.max(0, prev - 1) : 0)
      );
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
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

      const previousLists =
        queryClient.getQueriesData<PaginatedNotificationsResult>({
          queryKey: NOTIFICATIONS_QUERY_KEY,
        });
      const previousUnreadCount = queryClient.getQueryData<number>([
        ...NOTIFICATIONS_QUERY_KEY,
        "unread-count",
      ]);

      let wasUnread = false;

      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!prev || !Array.isArray(prev.items)) return prev;
          const target = prev.items.find((n) => n.id === id);
          if (!target) return prev;
          if (!target.isRead) wasUnread = true;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: prev.items.filter((n) => n.id !== id),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
      );

      if (wasUnread) {
        queryClient.setQueryData<number>(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          (prev) => (typeof prev === "number" ? Math.max(0, prev - 1) : 0)
        );
      }

      return { previousLists, previousUnreadCount };
    },
    onError: (_err, _id, context) => {
      context?.previousLists?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      if (typeof context?.previousUnreadCount === "number") {
        queryClient.setQueryData(
          [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
          context.previousUnreadCount
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DELETED_NOTIFICATIONS_QUERY_KEY });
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

      queryClient.setQueriesData<PaginatedNotificationsResult>(
        { queryKey: DELETED_NOTIFICATIONS_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const hadItem = prev.items.some((n) => n.id === id);
          if (!hadItem) return prev;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: prev.items.filter((n) => n.id !== id),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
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
