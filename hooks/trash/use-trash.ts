"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_PAGE_LIMIT,
  buildClientPagination,
} from "@/components/ui/pagination";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useDeletedTasksQuery } from "@/hooks/queries/use-kanban-tasks-query";
import { useDeletedNotificationsQuery } from "@/hooks/queries/use-notifications-query";
import { useDeletedNotesQuery } from "@/hooks/queries/use-note-trash-query";
import { useDeletedHabitsQuery } from "@/hooks/queries/use-habit-trash-query";
import { buildTrashItems, filterTrashItems } from "@/hooks/trash/trash-helpers";
import { useTrashActions } from "@/hooks/trash/use-trash-actions";
import type { TrashCategory } from "@/types/trash";

export function useTrash() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const [activeCategory, setActiveCategoryState] = useState<TrashCategory>("all");
  const [searchQuery, setSearchQueryState] = useState("");
  const [page, setPage] = useState(1);

  const taskPage = activeCategory === "task" ? page : 1;
  const notificationPage = activeCategory === "notification" ? page : 1;
  const notePage = activeCategory === "note" ? page : 1;
  const habitPage = activeCategory === "habit" ? page : 1;

  const tasksQuery = useDeletedTasksQuery(taskPage, DEFAULT_PAGE_LIMIT);
  const notifsQuery = useDeletedNotificationsQuery(
    notificationPage,
    DEFAULT_PAGE_LIMIT
  );
  const deletedNotesQuery = useDeletedNotesQuery(
    notePage,
    DEFAULT_PAGE_LIMIT,
    hasToken
  );
  const deletedHabitsQuery = useDeletedHabitsQuery(
    habitPage,
    DEFAULT_PAGE_LIMIT,
    hasToken
  );

  const deletedTasks = useMemo(
    () => tasksQuery.data?.items ?? [],
    [tasksQuery.data]
  );
  const deletedNotifications = useMemo(
    () => notifsQuery.data?.items ?? [],
    [notifsQuery.data]
  );
  const deletedNotes = useMemo(
    () => deletedNotesQuery.data?.items ?? [],
    [deletedNotesQuery.data]
  );
  const deletedHabits = useMemo(
    () => deletedHabitsQuery.data?.items ?? [],
    [deletedHabitsQuery.data]
  );

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/trash");
    }
  }, [isMounted, hasToken, router]);

  const allItems = useMemo(
    () =>
      buildTrashItems(
        deletedTasks,
        deletedNotifications,
        deletedNotes,
        deletedHabits
      ),
    [deletedTasks, deletedNotifications, deletedNotes, deletedHabits]
  );

  const counts = useMemo<Record<TrashCategory, number>>(() => {
    const taskTotal = tasksQuery.data?.pagination.total ?? deletedTasks.length;
    const notifTotal =
      notifsQuery.data?.pagination.total ?? deletedNotifications.length;
    const noteTotal =
      deletedNotesQuery.data?.pagination.total ?? deletedNotes.length;
    const habitTotal =
      deletedHabitsQuery.data?.pagination.total ?? deletedHabits.length;
    return {
      all: taskTotal + notifTotal + noteTotal + habitTotal,
      task: taskTotal,
      notification: notifTotal,
      note: noteTotal,
      habit: habitTotal,
      expense: 0,
    };
  }, [
    tasksQuery.data,
    deletedTasks.length,
    notifsQuery.data,
    deletedNotifications.length,
    deletedNotesQuery.data,
    deletedNotes.length,
    deletedHabitsQuery.data,
    deletedHabits.length,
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
    if (
      !hasSearch &&
      activeCategory === "note" &&
      deletedNotesQuery.data?.pagination
    ) {
      return deletedNotesQuery.data.pagination;
    }
    if (
      !hasSearch &&
      activeCategory === "habit" &&
      deletedHabitsQuery.data?.pagination
    ) {
      return deletedHabitsQuery.data.pagination;
    }
    return buildClientPagination(filteredItems.length, page, DEFAULT_PAGE_LIMIT);
  }, [
    hasSearch,
    activeCategory,
    tasksQuery.data,
    notifsQuery.data,
    deletedNotesQuery.data,
    deletedHabitsQuery.data,
    filteredItems.length,
    page,
  ]);

  const displayedItems = useMemo(() => {
    const isServerPaginated =
      !hasSearch &&
      (activeCategory === "task" ||
        activeCategory === "notification" ||
        activeCategory === "note" ||
        activeCategory === "habit");
    if (isServerPaginated) return filteredItems;
    const start = (pagination.page - 1) * pagination.limit;
    return filteredItems.slice(start, start + pagination.limit);
  }, [hasSearch, activeCategory, filteredItems, pagination.page, pagination.limit]);

  const actions = useTrashActions({
    displayedCount: displayedItems.length,
    page,
    onStepBackPage: () => setPage((prev) => Math.max(1, prev - 1)),
  });

  const activeError =
    activeCategory === "notification"
      ? notifsQuery.error
      : activeCategory === "note"
        ? deletedNotesQuery.error
        : activeCategory === "habit"
          ? deletedHabitsQuery.error
          : tasksQuery.error ||
            notifsQuery.error ||
            deletedNotesQuery.error ||
            deletedHabitsQuery.error;

  return {
    isCheckingAuth,
    isInitialLoading:
      (tasksQuery.isLoading && tasksQuery.fetchStatus !== "idle") ||
      (notifsQuery.isLoading && notifsQuery.fetchStatus !== "idle") ||
      (deletedNotesQuery.isLoading && deletedNotesQuery.fetchStatus !== "idle") ||
      (deletedHabitsQuery.isLoading && deletedHabitsQuery.fetchStatus !== "idle"),
    isFetching:
      tasksQuery.isFetching ||
      notifsQuery.isFetching ||
      deletedNotesQuery.isFetching ||
      deletedHabitsQuery.isFetching,
    isError:
      (activeCategory === "task" && tasksQuery.isError) ||
      (activeCategory === "notification" && notifsQuery.isError) ||
      (activeCategory === "note" && deletedNotesQuery.isError) ||
      (activeCategory === "habit" && deletedHabitsQuery.isError) ||
      (activeCategory === "all" &&
        tasksQuery.isError &&
        notifsQuery.isError &&
        deletedNotesQuery.isError &&
        deletedHabitsQuery.isError),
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
    handleRefetch: () => {
      tasksQuery.refetch();
      notifsQuery.refetch();
      deletedNotesQuery.refetch();
      deletedHabitsQuery.refetch();
    },
    handlePageChange: (nextPage: number) => {
      setPage(Math.min(Math.max(1, nextPage), pagination.pages));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    ...actions,
  };
}

export type UseTrashReturn = ReturnType<typeof useTrash>;
