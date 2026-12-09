"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DEFAULT_PAGE_LIMIT,
  buildClientPagination,
} from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import {
  useDeletedTasksQuery,
  useRestoreTaskMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import {
  useDeletedNotificationsQuery,
  useRestoreNotificationMutation,
} from "@/hooks/queries/use-notifications-query";
import {
  useDeletedNoteFoldersQuery,
  useRestoreNoteFolderMutation,
} from "@/hooks/queries/use-note-folders-query";
import type { TrashCategory, TrashItem } from "@/types/trash";

export function useTrash() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const [activeCategory, setActiveCategoryState] = useState<TrashCategory>("all");
  const [searchQuery, setSearchQueryState] = useState("");
  const [page, setPage] = useState(1);
  const [restoringTarget, setRestoringTarget] = useState<TrashItem | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const taskPage = activeCategory === "task" ? page : 1;
  const notificationPage = activeCategory === "notification" ? page : 1;

  const {
    data: paginatedDeletedTasks,
    isLoading: isTasksLoading,
    isFetching: isTasksFetching,
    fetchStatus: tasksFetchStatus,
    isError: isTasksError,
    error: tasksError,
    refetch: refetchTasks,
  } = useDeletedTasksQuery(taskPage, DEFAULT_PAGE_LIMIT);

  const {
    data: paginatedDeletedNotifications,
    isLoading: isNotifsLoading,
    isFetching: isNotifsFetching,
    fetchStatus: notifsFetchStatus,
    isError: isNotifsError,
    error: notifsError,
    refetch: refetchNotifs,
  } = useDeletedNotificationsQuery(notificationPage, DEFAULT_PAGE_LIMIT);

  const {
    data: deletedNoteFoldersData,
    isLoading: isNoteFoldersLoading,
    isFetching: isNoteFoldersFetching,
    fetchStatus: noteFoldersFetchStatus,
    isError: isNoteFoldersError,
    error: noteFoldersError,
    refetch: refetchNoteFolders,
  } = useDeletedNoteFoldersQuery(hasToken);

  const restoreTaskMutation = useRestoreTaskMutation();
  const restoreNotificationMutation = useRestoreNotificationMutation();
  const restoreNoteFolderMutation = useRestoreNoteFolderMutation();

  const deletedTasks = useMemo(
    () => paginatedDeletedTasks?.items ?? [],
    [paginatedDeletedTasks]
  );
  const deletedNotifications = useMemo(
    () => paginatedDeletedNotifications?.items ?? [],
    [paginatedDeletedNotifications]
  );
  const deletedNoteFolders = useMemo(
    () => deletedNoteFoldersData ?? [],
    [deletedNoteFoldersData]
  );

  const setActiveCategory = (category: TrashCategory) => {
    setActiveCategoryState(category);
    setPage(1);
  };

  const setSearchQuery = (query: string) => {
    setSearchQueryState(query);
    setPage(1);
  };

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/trash");
    }
  }, [isMounted, hasToken, router]);

  const allItems = useMemo<TrashItem[]>(() => {
    const taskItems: TrashItem[] = deletedTasks.map((task) => ({
      id: task.id,
      type: "task",
      title: task.title,
      description: task.description,
      status: "DELETED",
      deletedAt: task.deletedAt ?? task.updatedAt ?? task.createdAt,
      priority: task.priority,
      tags: task.tags,
    }));

    const notifItems: TrashItem[] = deletedNotifications.map((notif) => ({
      id: notif.id,
      type: "notification",
      title: notif.title,
      description: notif.message,
      status: "DELETED",
      deletedAt: notif.deletedAt ?? notif.updatedAt ?? notif.createdAt,
      notificationType: notif.type,
    }));

    const noteFolderItems: TrashItem[] = deletedNoteFolders.map((folder) => ({
      id: folder.id,
      type: "note-folder",
      title: folder.name,
      description:
        "Note folder — restore to bring it back to your Notes workspace.",
      status: "DELETED",
      deletedAt: folder.deletedAt ?? folder.createdAt,
      color: folder.color,
    }));

    return [...taskItems, ...notifItems, ...noteFolderItems].sort((a, b) => {
      const timeA = a.deletedAt ? new Date(a.deletedAt).getTime() : 0;
      const timeB = b.deletedAt ? new Date(b.deletedAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [deletedTasks, deletedNotifications, deletedNoteFolders]);

  const counts = useMemo<Record<TrashCategory, number>>(() => {
    const taskTotal = paginatedDeletedTasks?.pagination.total ?? deletedTasks.length;
    const notifTotal =
      paginatedDeletedNotifications?.pagination.total ??
      deletedNotifications.length;
    const noteTotal = deletedNoteFolders.length;
    return {
      all: taskTotal + notifTotal + noteTotal,
      task: taskTotal,
      notification: notifTotal,
      note: noteTotal,
      habit: 0,
      expense: 0,
    };
  }, [
    paginatedDeletedTasks,
    deletedTasks.length,
    paginatedDeletedNotifications,
    deletedNotifications.length,
    deletedNoteFolders.length,
  ]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeCategory !== "all") {
        if (activeCategory === "note") {
          if (item.type !== "note" && item.type !== "note-folder") return false;
        } else if (item.type !== activeCategory) {
          return false;
        }
      }
      if (!q) return true;
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = (item.description || "").toLowerCase().includes(q);
      const matchTag = (item.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchDesc || matchTag;
    });
  }, [allItems, activeCategory, searchQuery]);

  const hasSearch = searchQuery.trim() !== "";

  const pagination = useMemo(() => {
    if (!hasSearch && activeCategory === "task" && paginatedDeletedTasks?.pagination) {
      return paginatedDeletedTasks.pagination;
    }
    if (
      !hasSearch &&
      activeCategory === "notification" &&
      paginatedDeletedNotifications?.pagination
    ) {
      return paginatedDeletedNotifications.pagination;
    }
    return buildClientPagination(filteredItems.length, page, DEFAULT_PAGE_LIMIT);
  }, [
    hasSearch,
    activeCategory,
    paginatedDeletedTasks,
    paginatedDeletedNotifications,
    filteredItems.length,
    page,
  ]);

  const displayedItems = useMemo(() => {
    const isServerPaginated =
      !hasSearch &&
      (activeCategory === "task" || activeCategory === "notification");
    if (isServerPaginated) return filteredItems;
    const start = (pagination.page - 1) * pagination.limit;
    return filteredItems.slice(start, start + pagination.limit);
  }, [hasSearch, activeCategory, filteredItems, pagination.page, pagination.limit]);

  const isInitialLoading =
    (isTasksLoading && tasksFetchStatus !== "idle") ||
    (isNotifsLoading && notifsFetchStatus !== "idle") ||
    (isNoteFoldersLoading && noteFoldersFetchStatus !== "idle");
  const isFetching =
    isTasksFetching || isNotifsFetching || isNoteFoldersFetching;
  const isError =
    (activeCategory === "task" && isTasksError) ||
    (activeCategory === "notification" && isNotifsError) ||
    (activeCategory === "note" && isNoteFoldersError) ||
    (activeCategory === "all" &&
      isTasksError &&
      isNotifsError &&
      isNoteFoldersError);
  const activeError =
    activeCategory === "notification"
      ? notifsError
      : activeCategory === "note"
        ? noteFoldersError
        : tasksError || notifsError || noteFoldersError;
  const errorMessage =
    activeError instanceof Error
      ? activeError.message
      : "Could not load deleted items from server.";

  const handleRefetch = () => {
    refetchTasks();
    refetchNotifs();
    refetchNoteFolders();
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), pagination.pages);
    setPage(clamped);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isRestoring =
    restoreTaskMutation.isPending ||
    restoreNotificationMutation.isPending ||
    restoreNoteFolderMutation.isPending;

  const requestRestoreItem = (item: TrashItem) => {
    if (
      item.type !== "task" &&
      item.type !== "notification" &&
      item.type !== "note-folder"
    ) {
      toast.info(
        `Restore for ${item.type} items will be enabled once its API is ready.`
      );
      return;
    }
    setRestoringTarget(item);
  };

  const cancelRestoreItem = () => {
    if (!isRestoring) {
      setRestoringTarget(null);
    }
  };

  const confirmRestoreItem = async () => {
    if (!restoringTarget) return;

    setRestoringId(restoringTarget.id);
    const shouldStepBack = displayedItems.length <= 1 && page > 1;
    try {
      if (restoringTarget.type === "task") {
        await restoreTaskMutation.mutateAsync(restoringTarget.id);
        toast.success("Task restored to To Do");
      } else if (restoringTarget.type === "notification") {
        await restoreNotificationMutation.mutateAsync(restoringTarget.id);
        toast.success("Notification restored");
      } else if (restoringTarget.type === "note-folder") {
        await restoreNoteFolderMutation.mutateAsync(restoringTarget.id);
        toast.success("Note folder restored");
      }

      setRestoringTarget(null);
      if (shouldStepBack) {
        setPage((prev) => Math.max(1, prev - 1));
      }
    } catch (err: unknown) {
      toast.error(
        getApiErrorMessage(
          err,
          restoringTarget.type === "notification"
            ? "Failed to restore notification"
            : restoringTarget.type === "note-folder"
              ? "Failed to restore note folder"
              : "Failed to restore task"
        )
      );
    } finally {
      setRestoringId(null);
    }
  };

  return {
    isCheckingAuth,
    isInitialLoading,
    isFetching,
    isError,
    errorMessage,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    counts,
    filteredItems: displayedItems,
    pagination,
    restoringId,
    restoringTarget,
    isRestoring,
    handleRefetch,
    handlePageChange,
    requestRestoreItem,
    cancelRestoreItem,
    confirmRestoreItem,
  };
}

export type UseTrashReturn = ReturnType<typeof useTrash>;
