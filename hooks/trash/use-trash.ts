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
import { buildTrashItems, filterTrashItems } from "@/hooks/trash/trash-helpers";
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

  const tasksQuery = useDeletedTasksQuery(taskPage, DEFAULT_PAGE_LIMIT);
  const notifsQuery = useDeletedNotificationsQuery(
    notificationPage,
    DEFAULT_PAGE_LIMIT
  );
  const noteFoldersQuery = useDeletedNoteFoldersQuery(hasToken);

  const restoreTaskMutation = useRestoreTaskMutation();
  const restoreNotificationMutation = useRestoreNotificationMutation();
  const restoreNoteFolderMutation = useRestoreNoteFolderMutation();

  const deletedTasks = useMemo(
    () => tasksQuery.data?.items ?? [],
    [tasksQuery.data]
  );
  const deletedNotifications = useMemo(
    () => notifsQuery.data?.items ?? [],
    [notifsQuery.data]
  );
  const deletedNoteFolders = useMemo(
    () => noteFoldersQuery.data ?? [],
    [noteFoldersQuery.data]
  );

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/trash");
    }
  }, [isMounted, hasToken, router]);

  const allItems = useMemo(
    () => buildTrashItems(deletedTasks, deletedNotifications, deletedNoteFolders),
    [deletedTasks, deletedNotifications, deletedNoteFolders]
  );

  const counts = useMemo<Record<TrashCategory, number>>(() => {
    const taskTotal = tasksQuery.data?.pagination.total ?? deletedTasks.length;
    const notifTotal =
      notifsQuery.data?.pagination.total ?? deletedNotifications.length;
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
    tasksQuery.data,
    deletedTasks.length,
    notifsQuery.data,
    deletedNotifications.length,
    deletedNoteFolders.length,
  ]);

  const filteredItems = useMemo(
    () => filterTrashItems(allItems, activeCategory, searchQuery),
    [allItems, activeCategory, searchQuery]
  );

  const hasSearch = searchQuery.trim() !== "";

  const pagination = useMemo(() => {
    if (!hasSearch && activeCategory === "task" && tasksQuery.data?.pagination) {
      return tasksQuery.data.pagination;
    }
    if (
      !hasSearch &&
      activeCategory === "notification" &&
      notifsQuery.data?.pagination
    ) {
      return notifsQuery.data.pagination;
    }
    return buildClientPagination(filteredItems.length, page, DEFAULT_PAGE_LIMIT);
  }, [
    hasSearch,
    activeCategory,
    tasksQuery.data,
    notifsQuery.data,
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

  const activeError =
    activeCategory === "notification"
      ? notifsQuery.error
      : activeCategory === "note"
        ? noteFoldersQuery.error
        : tasksQuery.error || notifsQuery.error || noteFoldersQuery.error;

  const isRestoring =
    restoreTaskMutation.isPending ||
    restoreNotificationMutation.isPending ||
    restoreNoteFolderMutation.isPending;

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
      if (shouldStepBack) setPage((prev) => Math.max(1, prev - 1));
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
    isInitialLoading:
      (tasksQuery.isLoading && tasksQuery.fetchStatus !== "idle") ||
      (notifsQuery.isLoading && notifsQuery.fetchStatus !== "idle") ||
      (noteFoldersQuery.isLoading && noteFoldersQuery.fetchStatus !== "idle"),
    isFetching:
      tasksQuery.isFetching ||
      notifsQuery.isFetching ||
      noteFoldersQuery.isFetching,
    isError:
      (activeCategory === "task" && tasksQuery.isError) ||
      (activeCategory === "notification" && notifsQuery.isError) ||
      (activeCategory === "note" && noteFoldersQuery.isError) ||
      (activeCategory === "all" &&
        tasksQuery.isError &&
        notifsQuery.isError &&
        noteFoldersQuery.isError),
    errorMessage:
      activeError instanceof Error
        ? activeError.message
        : "Could not load deleted items from server.",
    activeCategory,
    setActiveCategory: (category: TrashCategory) => {
      setActiveCategoryState(category);
      setPage(1);
    },
    searchQuery,
    setSearchQuery: (query: string) => {
      setSearchQueryState(query);
      setPage(1);
    },
    counts,
    filteredItems: displayedItems,
    pagination,
    restoringId,
    restoringTarget,
    isRestoring,
    handleRefetch: () => {
      tasksQuery.refetch();
      notifsQuery.refetch();
      noteFoldersQuery.refetch();
    },
    handlePageChange: (nextPage: number) => {
      setPage(Math.min(Math.max(1, nextPage), pagination.pages));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    requestRestoreItem: (item: TrashItem) => {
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
    },
    cancelRestoreItem: () => {
      if (!isRestoring) setRestoringTarget(null);
    },
    confirmRestoreItem,
  };
}

export type UseTrashReturn = ReturnType<typeof useTrash>;
