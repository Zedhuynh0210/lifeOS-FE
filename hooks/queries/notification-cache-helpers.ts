import type { QueryClient, QueryKey } from "@tanstack/react-query";
import type { PaginatedNotificationsResult } from "@/types/notification";

export const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const;
export const DELETED_NOTIFICATIONS_QUERY_KEY = [
  "deleted-notifications",
] as const;
export const MARK_NOTIFICATION_UNREAD_MUTATION_KEY = [
  "notifications",
  "mark-unread",
] as const;

export const UNREAD_COUNT_QUERY_KEY = [
  ...NOTIFICATIONS_QUERY_KEY,
  "unread-count",
] as const;

export async function snapshotNotificationCaches(queryClient: QueryClient) {
  await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
  const previousLists =
    queryClient.getQueriesData<PaginatedNotificationsResult>({
      queryKey: NOTIFICATIONS_QUERY_KEY,
    });
  const previousUnreadCount =
    queryClient.getQueryData<number>(UNREAD_COUNT_QUERY_KEY);
  return { previousLists, previousUnreadCount };
}

export function restoreNotificationCaches(
  queryClient: QueryClient,
  context?: {
    previousLists?: Array<[QueryKey, PaginatedNotificationsResult | undefined]>;
    previousUnreadCount?: number;
  }
) {
  context?.previousLists?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
  if (typeof context?.previousUnreadCount === "number") {
    queryClient.setQueryData(
      UNREAD_COUNT_QUERY_KEY,
      context.previousUnreadCount
    );
  }
}

export function adjustUnreadCount(queryClient: QueryClient, delta: number) {
  queryClient.setQueryData<number>(UNREAD_COUNT_QUERY_KEY, (prev) =>
    typeof prev === "number" ? Math.max(0, prev + delta) : Math.max(0, delta)
  );
}

export function removeNotificationFromCache(
  queryClient: QueryClient,
  queryKey: QueryKey,
  id: string
): boolean {
  let wasUnread = false;

  queryClient.setQueriesData<PaginatedNotificationsResult>(
    { queryKey },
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

  return wasUnread;
}
