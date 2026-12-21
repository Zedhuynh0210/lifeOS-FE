"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { buildClientPagination } from "@/components/ui/pagination";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useKanbanTasksQuery } from "@/hooks/queries/use-kanban-tasks-query";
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
import { useKanbanTaskCrud } from "@/hooks/tasks/use-kanban-task-crud";
import { calendarDateStore } from "@/store/calendar-date-store";
import type { KanbanTask, TaskSourceFilter, TaskStatus } from "@/types/task";

export type { PriorityFilterValue, TaskScopeMode, TasksViewMode, TaskSourceFilter };

export function useKanbanBoard() {
  const {
    todayKey,
    selectedDate,
    taskScopeMode: scopeMode,
  } = useCalendarDateStore();
  const [page, setPage] = useState(1);
  const [sourceFilter, setSourceFilter] = useState<TaskSourceFilter>("all");

  const weekRange = useMemo(
    () => getWeekRangeFromKey(selectedDate),
    [selectedDate]
  );
  const queryParams = useMemo(
    () =>
      buildKanbanQueryParams(
        scopeMode,
        selectedDate,
        weekRange,
        page,
        sourceFilter
      ),
    [scopeMode, selectedDate, weekRange, page, sourceFilter]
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

  const {
    createTaskMutation,
    updateTaskStatusMutation,
    isSubmitting,
    handleSaveTask,
    deletingTask,
    isDeleting,
    requestDeleteTask,
    cancelDeleteTask,
    confirmDeleteTask,
  } = useKanbanTaskCrud({ tasks, scopeMode, page, setPage });

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilterValue>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<TasksViewMode>("board");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] =
    useState<TaskStatus>("TODO");

  const activeScopeLabel = useMemo(
    () => formatActiveScopeLabel(scopeMode, selectedDate, todayKey, weekRange),
    [scopeMode, selectedDate, todayKey, weekRange]
  );

  const isPastSelectedDate = scopeMode === "date" && selectedDate < todayKey;
  const modalDefaultDeadline = "";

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

  const handleSourceFilterChange = (nextSource: TaskSourceFilter) => {
    setSourceFilter(nextSource);
    if (nextSource === "meeting" && scopeMode === "date") {
      calendarDateStore.setTaskScopeMode("all");
    }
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
    isSubmitting,
    searchQuery,
    setSearchQuery,
    sourceFilter,
    setSourceFilter: handleSourceFilterChange,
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
      sourceFilter !== "all" ||
      searchQuery.trim() !== "" ||
      priorityFilter !== "all" ||
      tagFilter !== "all",
    clearFilters: () => {
      setSourceFilter("all");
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
    isDeleting,
    requestDeleteTask,
    cancelDeleteTask,
    confirmDeleteTask,
  };
}

export type UseKanbanBoardReturn = ReturnType<typeof useKanbanBoard>;
