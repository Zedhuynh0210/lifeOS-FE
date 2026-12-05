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

  const {
    data: paginatedDeletedTasks,
    isLoading,
    isFetching,
    fetchStatus,
    isError,
    error,
    refetch,
  } = useDeletedTasksQuery(page, DEFAULT_PAGE_LIMIT);
  const restoreTaskMutation = useRestoreTaskMutation();

  const deletedTasks = useMemo(
    () => paginatedDeletedTasks?.items ?? [],
    [paginatedDeletedTasks]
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

    return taskItems.sort((a, b) => {
      const timeA = a.deletedAt ? new Date(a.deletedAt).getTime() : 0;
      const timeB = b.deletedAt ? new Date(b.deletedAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [deletedTasks]);

  const counts = useMemo<Record<TrashCategory, number>>(() => {
    const taskTotal = paginatedDeletedTasks?.pagination.total ?? deletedTasks.length;
    return {
      all: taskTotal,
      task: taskTotal,
      note: 0,
      habit: 0,
      expense: 0,
    };
  }, [paginatedDeletedTasks, deletedTasks.length]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeCategory !== "all" && item.type !== activeCategory) return false;
      if (!q) return true;
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = (item.description || "").toLowerCase().includes(q);
      const matchTag = (item.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchDesc || matchTag;
    });
  }, [allItems, activeCategory, searchQuery]);

  const pagination = useMemo(() => {
    const isTaskBackedView =
      (activeCategory === "all" || activeCategory === "task") &&
      searchQuery.trim() === "";
    if (isTaskBackedView && paginatedDeletedTasks?.pagination) {
      return paginatedDeletedTasks.pagination;
    }
    return buildClientPagination(filteredItems.length, page, DEFAULT_PAGE_LIMIT);
  }, [activeCategory, searchQuery, paginatedDeletedTasks, filteredItems.length, page]);

  const isInitialLoading = isLoading && fetchStatus !== "idle";
  const errorMessage =
    error instanceof Error
      ? error.message
      : "Could not load deleted items from server.";

  const handleRefetch = () => {
    refetch();
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), pagination.pages);
    setPage(clamped);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isRestoring = restoreTaskMutation.isPending;

  const requestRestoreItem = (item: TrashItem) => {
    if (item.type !== "task") {
      toast.info(`Restore for ${item.type} items will be enabled once its API is ready.`);
      return;
    }
    setRestoringTarget(item);
  };

  const cancelRestoreItem = () => {
    if (!restoreTaskMutation.isPending) {
      setRestoringTarget(null);
    }
  };

  const confirmRestoreItem = async () => {
    if (!restoringTarget) return;

    setRestoringId(restoringTarget.id);
    const shouldStepBack = deletedTasks.length <= 1 && page > 1;
    try {
      await restoreTaskMutation.mutateAsync(restoringTarget.id);
      setRestoringTarget(null);
      if (shouldStepBack) {
        setPage((prev) => Math.max(1, prev - 1));
      }
      toast.success("Task restored to To Do");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to restore task"));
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
    filteredItems,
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
