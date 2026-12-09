"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { buildClientPagination } from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import { toApiTaskPriority, toIsoDeadline } from "@/services/task";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useKanbanTasksQuery,
  useRestoreTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import {
  ALL_TASKS_LIMIT,
  buildKanbanQueryParams,
  extractAvailableTaskTags,
  filterKanbanTasks,
  formatActiveScopeLabel,
  getWeekRangeFromKey,
  type PriorityFilterValue,
  type TaskScopeMode,
  type TasksViewMode,
} from "@/hooks/tasks/kanban-board-helpers";
import { useKanbanInteractions } from "@/hooks/tasks/use-kanban-interactions";
import { useKanbanSubtasks } from "@/hooks/tasks/use-kanban-subtasks";
import { calendarDateStore } from "@/store/calendar-date-store";
import type { KanbanTask, TaskStatus } from "@/types/task";

export type { PriorityFilterValue, TaskScopeMode, TasksViewMode };

export function useKanbanBoard() {
  const {
    todayKey,
    selectedDate,
    taskScopeMode: scopeMode,
  } = useCalendarDateStore();
  const [page, setPage] = useState(1);

  const weekRange = useMemo(
    () => getWeekRangeFromKey(selectedDate),
    [selectedDate]
  );
  const queryParams = useMemo(
    () => buildKanbanQueryParams(scopeMode, selectedDate, weekRange, page),
    [scopeMode, selectedDate, weekRange, page]
  );

  const {
    data: paginatedData,
    isLoading,
    isFetching,
    fetchStatus,
    isError,
    error,
    refetch: refetchTasks,
  } = useKanbanTasksQuery(queryParams);

  const createTaskMutation = useCreateTaskMutation();
  const updateTaskMutation = useUpdateTaskMutation();
  const updateTaskStatusMutation = useUpdateTaskStatusMutation();
  const deleteTaskMutation = useDeleteTaskMutation();
  const restoreTaskMutation = useRestoreTaskMutation();
  const subtasksHandlers = useKanbanSubtasks();

  const tasks = useMemo(() => paginatedData?.items ?? [], [paginatedData]);
  const pagination = useMemo(
    () =>
      paginatedData?.pagination ??
      buildClientPagination(
        tasks.length,
        queryParams.page ?? 1,
        queryParams.limit ?? ALL_TASKS_LIMIT
      ),
    [paginatedData, tasks.length, queryParams.page, queryParams.limit]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilterValue>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<TasksViewMode>("board");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] =
    useState<TaskStatus>("TODO");
  const [deletingTask, setDeletingTask] = useState<KanbanTask | null>(null);

  const activeScopeLabel = useMemo(
    () => formatActiveScopeLabel(scopeMode, selectedDate, todayKey, weekRange),
    [scopeMode, selectedDate, todayKey, weekRange]
  );

  const isPastSelectedDate = scopeMode === "date" && selectedDate < todayKey;
  const modalDefaultDeadline =
    scopeMode === "date"
      ? selectedDate < todayKey
        ? todayKey
        : selectedDate
      : "";

  const availableTags = useMemo(() => extractAvailableTaskTags(tasks), [tasks]);

  const filteredTasks = useMemo(
    () => filterKanbanTasks(tasks, searchQuery, priorityFilter, tagFilter),
    [tasks, searchQuery, priorityFilter, tagFilter]
  );

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "DONE").length;
  const completionRate = totalCount
    ? Math.round((doneCount / totalCount) * 100)
    : 0;
  const activeEditingTask = useMemo(() => {
    if (!editingTask) return null;
    return tasks.find((t) => t.id === editingTask.id) ?? editingTask;
  }, [editingTask, tasks]);

  const handleScopeChange = (mode: TaskScopeMode) => {
    calendarDateStore.setTaskScopeMode(mode);
    setPage(1);
  };

  const handleJumpToToday = () => {
    calendarDateStore.jumpToToday();
    setPage(1);
  };

  const interactions = useKanbanInteractions({
    tasks,
    scopeMode,
    selectedDate,
    todayKey,
    isPastSelectedDate,
    onJumpToToday: handleJumpToToday,
    createTask: (payload) => createTaskMutation.mutateAsync(payload),
    updateTaskStatus: (vars) => updateTaskStatusMutation.mutateAsync(vars),
    mutateTaskStatus: (vars, callbacks) =>
      updateTaskStatusMutation.mutate(vars, callbacks),
  });

  const handleSaveTask = async (
    payload: Omit<KanbanTask, "id" | "createdAt">,
    existingId?: string
  ) => {
    const apiPayload = {
      title: payload.title,
      description: payload.description,
      priority: toApiTaskPriority(payload.priority),
      deadline: toIsoDeadline(payload.deadline),
      tags: payload.tags,
    };

    if (existingId) {
      const existingTask = tasks.find((t) => t.id === existingId);
      await updateTaskMutation.mutateAsync({
        id: existingId,
        payload: apiPayload,
      });
      if (existingTask && existingTask.status !== payload.status) {
        await updateTaskStatusMutation.mutateAsync({
          id: existingId,
          status: payload.status,
        });
      }
      toast.success("Task updated successfully");
    } else {
      const created = await createTaskMutation.mutateAsync(apiPayload);
      if (created && payload.status && payload.status !== "TODO") {
        await updateTaskStatusMutation.mutateAsync({
          id: created.id,
          status: payload.status,
        });
      }
      toast.success("Task created successfully");
    }
  };

  const confirmDeleteTask = async () => {
    if (!deletingTask) return;
    const targetId = deletingTask.id;
    const targetTitle = deletingTask.title;
    const shouldStepBack =
      scopeMode === "all" && tasks.length <= 1 && page > 1;
    try {
      await deleteTaskMutation.mutateAsync(targetId);
      setDeletingTask(null);
      if (shouldStepBack) setPage((prev) => Math.max(1, prev - 1));
      toast.success(`"${targetTitle}" moved to Trash`, {
        duration: 6000,
        classNames: { actionButton: "toast-restore-btn" },
        action: {
          label: "Restore",
          onClick: () => {
            restoreTaskMutation
              .mutateAsync(targetId)
              .then(() => toast.success(`Restored "${targetTitle}"`))
              .catch((err: unknown) =>
                toast.error(getApiErrorMessage(err, "Failed to restore task"))
              );
          },
        },
      });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete task"));
    }
  };

  return {
    todayKey,
    scopeMode,
    selectedDate,
    isPastSelectedDate,
    activeScopeLabel,
    modalDefaultDeadline,
    handleJumpToToday,
    handleSelectActiveDate: () => handleScopeChange("date"),
    handleSelectNoDeadline: () => handleScopeChange("noDeadline"),
    handleSelectThisWeek: () => handleScopeChange("week"),
    handleSelectAllTasks: () => handleScopeChange("all"),
    isFetching,
    isError,
    errorMessage:
      error instanceof Error
        ? error.message
        : "Please check your connection and try again.",
    isInitialLoading: isLoading && fetchStatus !== "idle",
    isSubmitting:
      createTaskMutation.isPending ||
      updateTaskMutation.isPending ||
      updateTaskStatusMutation.isPending,
    searchQuery,
    setSearchQuery,
    priorityFilter,
    setPriorityFilter,
    tagFilter,
    setTagFilter,
    viewMode,
    setViewMode,
    availableTags,
    filteredTasks,
    pagination,
    handlePageChange: (nextPage: number) => {
      setPage(Math.min(Math.max(1, nextPage), pagination.pages));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    totalCount,
    doneCount,
    completionRate,
    hasActiveFilters:
      searchQuery.trim() !== "" ||
      priorityFilter !== "all" ||
      tagFilter !== "all",
    clearFilters: () => {
      setSearchQuery("");
      setPriorityFilter("all");
      setTagFilter("all");
    },
    handleRefetch: () => refetchTasks(),
    ...interactions,
    modalOpen,
    editingTask: activeEditingTask,
    modalDefaultStatus,
    openCreateModal: (status: TaskStatus = "TODO") => {
      if (isPastSelectedDate) {
        handleJumpToToday();
        toast.info("Cannot create tasks on past dates — switched to today");
      }
      setEditingTask(null);
      setModalDefaultStatus(status);
      setModalOpen(true);
    },
    openEditModal: (task: KanbanTask) => {
      setEditingTask(task);
      setModalDefaultStatus(task.status);
      setModalOpen(true);
    },
    closeModal: () => setModalOpen(false),
    handleSaveTask,
    ...subtasksHandlers,
    deletingTask,
    isDeleting: deleteTaskMutation.isPending,
    requestDeleteTask: (taskId: string) =>
      setDeletingTask(tasks.find((t) => t.id === taskId) ?? null),
    cancelDeleteTask: () => {
      if (!deleteTaskMutation.isPending) setDeletingTask(null);
    },
    confirmDeleteTask,
  };
}

export type UseKanbanBoardReturn = ReturnType<typeof useKanbanBoard>;
