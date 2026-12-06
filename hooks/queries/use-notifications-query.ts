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
    staleTime: 1000 * 60, // 1 minute fresh cache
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
