"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { buildClientPagination } from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import { formatVnDate } from "@/lib/date";
import { useDeadlinesStore } from "@/hooks/use-deadlines-store";
import {
  useDeleteNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useMarkNotificationUnreadMutation,
  useNotificationsQuery,
  useUnreadNotificationsCountQuery,
} from "@/hooks/queries/use-notifications-query";
import type { NotificationItem } from "@/types/notification";

export type NotificationFilter = "all" | "unread";
const NOTIFICATIONS_PAGE_LIMIT = 10;

function buildCompactPages(current: number, total: number): Array<number | "..."> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "..."> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}

export function formatNotificationTime(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatVnDate(dateStr);
}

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
      // Ignore hidden responsive instance (desktop vs mobile) so it doesn't close the visible trigger before click toggles it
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

  const notifications = useMemo(() => {
    if (filter === "unread") {
      return rawItems.filter((n) => !n.isRead);
    }
    return rawItems;
  }, [rawItems, filter]);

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

  const unreadCount = Math.max(0, serverUnreadTotal);
  const isInitialLoading = isLoading && fetchStatus !== "idle";
  const errorMessage =
    error instanceof Error
      ? error.message
      : "Could not load notifications.";

  const setFilter = (next: NotificationFilter) => {
    setFilterState(next);
    setPage(1);
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleOpen = () => {
    onOpenChange(!open);
  };

  const handleRefresh = () => {
    refetch();
    refetchUnreadCount();
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), pagination.pages);
    setPage(clamped);
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkAllRead = async () => {
    if (markAllReadMutation.isPending) return;
    try {
      await markAllReadMutation.mutateAsync();
      if (filter === "unread") {
        setPage(1);
      }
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

  const handleCloseDetail = () => {
    setSelectedNotification(null);
  };

  const handleGoToRelatedItem = () => {
    if (!selectedNotification) return;
    const targetHref = selectedNotification.href;
    setSelectedNotification(null);
    router.push(targetHref);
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
      if (selectedNotification?.id === item.id) {
        setSelectedNotification(null);
      }
      if (shouldStepBack) {
        setPage((prev) => Math.max(1, prev - 1));
      }
      toast.success("Notification deleted");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete notification"));
    } finally {
      setDeletingId(null);
    }
  };

  const isItemRead = (item: NotificationItem) => item.isRead;

  const highestSeverity = useMemo<"overdue" | "approaching" | "normal">(() => {
    const hasUnreadOverdue =
      (deadlineSummary?.overdueCount ?? 0) > 0 ||
      rawItems.some((n) => !n.isRead && n.type === "OVERDUE");
    if (hasUnreadOverdue) return "overdue";

    const hasUnreadApproaching =
      (deadlineSummary?.approachingCount ?? 0) > 0 ||
      rawItems.some((n) => !n.isRead && n.type === "APPROACHING");
    if (hasUnreadApproaching) return "approaching";

    return "normal";
  }, [deadlineSummary, rawItems]);

  return {
    containerRef,
    listRef,
    open,
    filter,
    setFilter,
    notifications,
    pagination,
    pageNumbers,
    unreadCount,
    deadlineSummary,
    highestSeverity,
    isInitialLoading,
    isFetching,
    isMarkingAllRead: markAllReadMutation.isPending,
    isError,
    errorMessage,
    handleToggleOpen,
    handleRefresh,
    handlePageChange,
    handleMarkAllRead,
    handleItemClick,
    markingUnreadIds,
    handleMarkNotificationUnread,
    deletingId,
    handleDeleteNotification,
    selectedNotification,
    handleCloseDetail,
    handleGoToRelatedItem,
    isItemRead,
  };
}

export type UseNotificationsDropdownReturn = ReturnType<
  typeof useNotificationsDropdown
>;
