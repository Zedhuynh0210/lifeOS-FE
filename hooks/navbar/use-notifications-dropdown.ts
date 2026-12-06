"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_PAGE_LIMIT,
  buildClientPagination,
} from "@/components/ui/pagination";
import { getCookie } from "@/lib/cookies";
import { formatVnDate } from "@/lib/date";
import {
  useCheckTaskDeadlinesMutation,
  useNotificationsQuery,
  useUnreadNotificationsCountQuery,
} from "@/hooks/queries/use-notifications-query";
import type { NotificationItem } from "@/types/notification";

export type NotificationFilter = "all" | "unread";

// Call POST /tasks/check-deadlines only once when the user enters the app
// (deduplicated across desktop/mobile Navbar instances and client route transitions).
let hasCheckedDeadlinesOnAppEntry = false;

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
  const [filter, setFilterState] = useState<NotificationFilter>("all");
  const [page, setPage] = useState(1);
  const [localReadIds, setLocalReadIds] = useState<string[]>([]);
  const [deadlineSummary, setDeadlineSummary] = useState<{
    overdueCount: number;
    approachingCount: number;
  } | null>(null);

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
    limit: DEFAULT_PAGE_LIMIT,
  });

  const { data: serverUnreadTotal = 0, refetch: refetchUnreadCount } =
    useUnreadNotificationsCountQuery();
  const checkDeadlinesMutation = useCheckTaskDeadlinesMutation();
  const checkDeadlinesMutateRef = useRef(checkDeadlinesMutation.mutate);

  useEffect(() => {
    checkDeadlinesMutateRef.current = checkDeadlinesMutation.mutate;
  }, [checkDeadlinesMutation.mutate]);

  // Trigger POST /tasks/check-deadlines once when the authenticated user enters the app
  useEffect(() => {
    if (typeof window === "undefined" || !getCookie("token")) return;
    if (hasCheckedDeadlinesOnAppEntry) return;
    hasCheckedDeadlinesOnAppEntry = true;
    checkDeadlinesMutateRef.current(undefined, {
      onSuccess: (result) => {
        setDeadlineSummary({
          overdueCount: result.overdue.length,
          approachingCount: result.approaching.length,
        });
      },
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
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
      return rawItems.filter((n) => !n.isRead && !localReadIds.includes(n.id));
    }
    return rawItems;
  }, [rawItems, filter, localReadIds]);

  const pagination = useMemo(
    () =>
      paginatedData?.pagination ??
      buildClientPagination(rawItems.length, page, DEFAULT_PAGE_LIMIT),
    [paginatedData, rawItems.length, page]
  );

  const locallyReadUnreadCount = useMemo(
    () => rawItems.filter((n) => !n.isRead && localReadIds.includes(n.id)).length,
    [rawItems, localReadIds]
  );

  const unreadCount = Math.max(0, serverUnreadTotal - locallyReadUnreadCount);
  const isInitialLoading = isLoading && fetchStatus !== "idle";
  const errorMessage =
    error instanceof Error
      ? error.message
      : "Could not load notifications.";

  const setFilter = (next: NotificationFilter) => {
    setFilterState(next);
    setPage(1);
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
  };

  const handleMarkAllRead = () => {
    setLocalReadIds((prev) => {
      const next = new Set(prev);
      rawItems.forEach((n) => {
        if (!n.isRead) next.add(n.id);
      });
      return Array.from(next);
    });
  };

  const handleItemClick = (item: NotificationItem) => {
    if (!item.isRead && !localReadIds.includes(item.id)) {
      setLocalReadIds((prev) => [...prev, item.id]);
    }
    onOpenChange(false);
    router.push(item.href);
  };

  const isItemRead = (item: NotificationItem) =>
    item.isRead || localReadIds.includes(item.id);

  const highestSeverity = useMemo<"overdue" | "approaching" | "normal">(() => {
    const hasUnreadOverdue =
      (deadlineSummary?.overdueCount ?? 0) > 0 ||
      rawItems.some(
        (n) => !n.isRead && !localReadIds.includes(n.id) && n.type === "OVERDUE"
      );
    if (hasUnreadOverdue) return "overdue";

    const hasUnreadApproaching =
      (deadlineSummary?.approachingCount ?? 0) > 0 ||
      rawItems.some(
        (n) =>
          !n.isRead && !localReadIds.includes(n.id) && n.type === "APPROACHING"
      );
    if (hasUnreadApproaching) return "approaching";

    return "normal";
  }, [deadlineSummary, rawItems, localReadIds]);

  return {
    containerRef,
    open,
    filter,
    setFilter,
    notifications,
    pagination,
    unreadCount,
    deadlineSummary,
    highestSeverity,
    isInitialLoading,
    isFetching: isFetching || checkDeadlinesMutation.isPending,
    isError,
    errorMessage,
    handleToggleOpen,
    handleRefresh,
    handlePageChange,
    handleMarkAllRead,
    handleItemClick,
    isItemRead,
  };
}

export type UseNotificationsDropdownReturn = ReturnType<
  typeof useNotificationsDropdown
>;
