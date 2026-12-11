"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { buildClientPagination } from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import {
  isHabitReminderType,
  isHabitStreakBrokenType,
} from "@/services/notification";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import {
  useDeleteNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useMarkNotificationUnreadMutation,
  useNotificationsQuery,
  useUnreadNotificationsCountQuery,
} from "@/hooks/queries/use-notifications-query";
import {
  NOTIFICATIONS_PAGE_LIMIT,
  buildCompactPages,
  formatNotificationTime,
  type NotificationFilter,
} from "@/hooks/navbar/notification-dropdown-helpers";
import type { NotificationItem } from "@/types/notification";

export { formatNotificationTime, type NotificationFilter };

interface UseNotificationsDropdownOptions {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function useNotificationsDropdown({
  open,
  onOpenChange,
}: UseNotificationsDropdownOptions) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [filter, setFilterState] = useState<NotificationFilter>("all");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [markingUnreadIds, setMarkingUnreadIds] = useState<string[]>([]);
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationItem | null>(null);

  const isReadParam = filter === "unread" ? false : undefined;

  const {
    data: paginatedData,
    isLoading,
    isFetching,
    fetchStatus,
    isError,
    error,
    refetch,
  } = useNotificationsQuery({
    isRead: isReadParam,
    page,
    limit: NOTIFICATIONS_PAGE_LIMIT,
  });

  const { data: serverUnreadTotal = 0, refetch: refetchUnreadCount } =
    useUnreadNotificationsCountQuery();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();
  const markAsReadMutation = useMarkNotificationReadMutation();
  const markAsUnreadMutation = useMarkNotificationUnreadMutation();
  const deleteNotificationMutation = useDeleteNotificationMutation();

  const { overdue, approaching, hasReceived } = useDeadlinesStore();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      if (!container.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onOpenChange]);

  const rawItems = useMemo(() => paginatedData?.items ?? [], [paginatedData]);

  const notifications = useMemo(
    () => (filter === "unread" ? rawItems.filter((n) => !n.isRead) : rawItems),
    [rawItems, filter]
  );

  const pagination = useMemo(
    () =>
      paginatedData?.pagination ??
      buildClientPagination(rawItems.length, page, NOTIFICATIONS_PAGE_LIMIT),
    [paginatedData, rawItems.length, page]
  );

  const pageNumbers = useMemo(
    () => buildCompactPages(pagination.page, pagination.pages),
    [pagination.page, pagination.pages]
  );

  const deadlineSummary = useMemo(
    () =>
      hasReceived
        ? {
            overdueCount: overdue.length,
            approachingCount: approaching.length,
          }
        : null,
    [hasReceived, overdue.length, approaching.length]
  );

  const handleMarkAllRead = async () => {
    if (markAllReadMutation.isPending) return;
    try {
      await markAllReadMutation.mutateAsync();
      if (filter === "unread") setPage(1);
      toast.success("All notifications marked as read");
    } catch (err: unknown) {
      toast.error(
        getApiErrorMessage(err, "Failed to mark all notifications as read")
      );
    }
  };

  const handleItemClick = (item: NotificationItem) => {
    onOpenChange(false);
    setSelectedNotification({ ...item, isRead: true });

    if (!item.isRead) {
      markAsReadMutation.mutate(item.id, {
        onError: (err: unknown) => {
          setSelectedNotification((prev) =>
            prev && prev.id === item.id ? { ...prev, isRead: false } : prev
          );
          toast.error(
            getApiErrorMessage(err, "Failed to mark notification as read")
          );
        },
      });
    }
  };

  const handleMarkNotificationUnread = (item: NotificationItem) => {
    if (!item.isRead || markingUnreadIds.includes(item.id)) return;
    setMarkingUnreadIds((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id]
    );
    setSelectedNotification((prev) =>
      prev && prev.id === item.id ? { ...prev, isRead: false } : prev
    );

    void markAsUnreadMutation
      .mutateAsync(item.id)
      .catch((err: unknown) => {
        setSelectedNotification((prev) =>
          prev && prev.id === item.id ? { ...prev, isRead: true } : prev
        );
        toast.error(
          getApiErrorMessage(err, "Failed to mark notification as unread")
        );
      })
      .finally(() => {
        setMarkingUnreadIds((prev) => prev.filter((id) => id !== item.id));
      });
  };

  const handleDeleteNotification = async (item: NotificationItem) => {
    if (deleteNotificationMutation.isPending) return;
    setDeletingId(item.id);
    const shouldStepBack = notifications.length <= 1 && page > 1;
    try {
      await deleteNotificationMutation.mutateAsync(item.id);
      if (selectedNotification?.id === item.id) setSelectedNotification(null);
      if (shouldStepBack) setPage((prev) => Math.max(1, prev - 1));
      toast.success("Notification deleted");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete notification"));
    } finally {
      setDeletingId(null);
    }
  };

  const highestSeverity = useMemo<"overdue" | "approaching" | "normal">(() => {
    const hasUnreadOverdue =
      (deadlineSummary?.overdueCount ?? 0) > 0 ||
      rawItems.some(
        (n) =>
          !n.isRead &&
          (n.type === "OVERDUE" || isHabitStreakBrokenType(n.type))
      );
    if (hasUnreadOverdue) return "overdue";

    const hasUnreadApproaching =
      (deadlineSummary?.approachingCount ?? 0) > 0 ||
      rawItems.some(
        (n) =>
          !n.isRead &&
          (n.type === "APPROACHING" || isHabitReminderType(n.type))
      );
    if (hasUnreadApproaching) return "approaching";

    return "normal";
  }, [deadlineSummary, rawItems]);

  return {
    containerRef,
    listRef,
    open,
    filter,
    setFilter: (next: NotificationFilter) => {
      setFilterState(next);
      setPage(1);
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    },
    notifications,
    pagination,
    pageNumbers,
    unreadCount: Math.max(0, serverUnreadTotal),
    deadlineSummary,
    highestSeverity,
    isInitialLoading: isLoading && fetchStatus !== "idle",
    isFetching,
    isMarkingAllRead: markAllReadMutation.isPending,
    isError,
    errorMessage:
      error instanceof Error
        ? error.message
        : "Could not load notifications.",
    handleToggleOpen: () => onOpenChange(!open),
    handleRefresh: () => {
      refetch();
      refetchUnreadCount();
    },
    handlePageChange: (nextPage: number) => {
      setPage(Math.min(Math.max(1, nextPage), pagination.pages));
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    },
    handleMarkAllRead,
    handleItemClick,
    markingUnreadIds,
    handleMarkNotificationUnread,
    deletingId,
    handleDeleteNotification,
    selectedNotification,
    handleCloseDetail: () => setSelectedNotification(null),
    handleGoToRelatedItem: () => {
      if (!selectedNotification) return;
      const targetHref = selectedNotification.href;
      setSelectedNotification(null);
      router.push(targetHref);
    },
    isItemRead: (item: NotificationItem) => item.isRead,
  };
}

export type UseNotificationsDropdownReturn = ReturnType<
  typeof useNotificationsDropdown
>;
