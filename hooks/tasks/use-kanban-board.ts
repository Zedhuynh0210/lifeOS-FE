"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { KANBAN_COLUMNS } from "@/components/tasks/kanban-data";
import { buildClientPagination } from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import { formatVnDateKeyToDisplay, getVnDateKey } from "@/lib/date";
import { toApiTaskPriority, toIsoDeadline } from "@/services/task";
import {
  useAddSubtaskMutation,
  useCreateTaskMutation,
  useDeleteSubtaskMutation,
  useDeleteTaskMutation,
  useKanbanTasksQuery,
  useTasksCalendarQuery,
  useUpdateSubtaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import {
  GetTasksParams,
  KanbanTask,
  TaskCalendarDaySummary,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
} from "@/types/task";

export type PriorityFilterValue = TaskPriority | "all";
export type TasksViewMode = "board" | "list";
export type TaskScopeMode = "date" | "noDeadline" | "week" | "all";

export interface CalendarCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  summary: TaskCalendarDaySummary | null;
}

const DAILY_LIMIT = 100;
const ALL_TASKS_LIMIT = 50;

function formatUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWeekRangeFromKey(dateKey: string): {
  startDate: string;
  endDate: string;
} {
  const [y, m, d] = dateKey.split("-").map(Number);
  const current = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = current.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(current);
  monday.setUTCDate(current.getUTCDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  return {
    startDate: formatUtcDateKey(monday),
    endDate: formatUtcDateKey(sunday),
  };
}

function buildMonthGrid(
  year: number,
  month: number,
  todayKey: string,
  selectedDate: string,
  scopeMode: TaskScopeMode,
  daysMap: Record<string, TaskCalendarDaySummary>
): CalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstDayOfWeek = firstOfMonth.getUTCDay();
  const leadingOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; // Monday-first

  const totalCells = Math.ceil((leadingOffset + daysInMonth) / 7) * 7;
  const cells: CalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(Date.UTC(year, month - 1, 1 - leadingOffset + i));
    const dateKey = formatUtcDateKey(cellDate);
    const inCurrentMonth =
      cellDate.getUTCFullYear() === year &&
      cellDate.getUTCMonth() + 1 === month;

    cells.push({
      dateKey,
      day: cellDate.getUTCDate(),
      inCurrentMonth,
      isToday: dateKey === todayKey,
      isSelected: scopeMode === "date" && dateKey === selectedDate,
      summary: daysMap[dateKey] ?? null,
    });
  }

  return cells;
}

export function useKanbanBoard() {
  const [todayKey] = useState(() => getVnDateKey(new Date()));
  const [calendarYear, setCalendarYear] = useState(() =>
    Number(todayKey.slice(0, 4))
  );
  const [calendarMonth, setCalendarMonth] = useState(() =>
    Number(todayKey.slice(5, 7))
  );
  const [scopeMode, setScopeMode] = useState<TaskScopeMode>("date");
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [isCalendarOpen, setIsCalendarOpen] = useState(true);
  const [page, setPage] = useState(1);

  const weekRange = useMemo(() => getWeekRangeFromKey(todayKey), [todayKey]);

  const queryParams = useMemo<GetTasksParams>(() => {
    if (scopeMode === "date") {
      return { date: selectedDate, page: 1, limit: DAILY_LIMIT };
    }
    if (scopeMode === "noDeadline") {
      return { noDeadline: true, page: 1, limit: DAILY_LIMIT };
    }
    if (scopeMode === "week") {
      return {
        startDate: weekRange.startDate,
        endDate: weekRange.endDate,
        page: 1,
        limit: DAILY_LIMIT,
      };
    }
    return { page, limit: ALL_TASKS_LIMIT };
  }, [scopeMode, selectedDate, weekRange, page]);

  const {
    data: paginatedData,
    isLoading,
    isFetching: isTasksFetching,
    fetchStatus,
    isError,
    error,
    refetch: refetchTasks,
  } = useKanbanTasksQuery(queryParams);

  const {
    data: calendarData,
    isLoading: isCalendarLoading,
    isFetching: isCalendarFetching,
    refetch: refetchCalendar,
  } = useTasksCalendarQuery(calendarMonth, calendarYear);

  const createTaskMutation = useCreateTaskMutation();
  const updateTaskMutation = useUpdateTaskMutation();
  const updateTaskStatusMutation = useUpdateTaskStatusMutation();
  const deleteTaskMutation = useDeleteTaskMutation();
  const addSubtaskMutation = useAddSubtaskMutation();
  const updateSubtaskMutation = useUpdateSubtaskMutation();
  const deleteSubtaskMutation = useDeleteSubtaskMutation();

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

  // Filters & view state
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilterValue>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<TasksViewMode>("board");

  // Drag & Drop states
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  // Inline quick add per column
  const [quickAddCol, setQuickAddCol] = useState<TaskStatus | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState("");

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] =
    useState<TaskStatus>("TODO");

  // Delete Confirmation Modal
  const [deletingTask, setDeletingTask] = useState<KanbanTask | null>(null);

  const calendarDays = useMemo(() => calendarData?.days ?? {}, [calendarData]);
  const noDeadlineCount = calendarData?.noDeadlineCount ?? 0;

  const calendarCells = useMemo(
    () =>
      buildMonthGrid(
        calendarYear,
        calendarMonth,
        todayKey,
        selectedDate,
        scopeMode,
        calendarDays
      ),
    [calendarYear, calendarMonth, todayKey, selectedDate, scopeMode, calendarDays]
  );

  const selectedDaySummary = useMemo<TaskCalendarDaySummary | null>(
    () => (scopeMode === "date" ? (calendarDays[selectedDate] ?? null) : null),
    [scopeMode, calendarDays, selectedDate]
  );

  const activeScopeLabel = useMemo(() => {
    if (scopeMode === "date") {
      const display = formatVnDateKeyToDisplay(selectedDate);
      return selectedDate === todayKey
        ? `Hôm nay • ${display}`
        : `Ngày ${display}`;
    }
    if (scopeMode === "noDeadline") {
      return "Chưa xếp lịch (No Date)";
    }
    if (scopeMode === "week") {
      return `Tuần này (${formatVnDateKeyToDisplay(weekRange.startDate)} – ${formatVnDateKeyToDisplay(weekRange.endDate)})`;
    }
    return "Tất cả công việc";
  }, [scopeMode, selectedDate, todayKey, weekRange]);

  const isPastSelectedDate = scopeMode === "date" && selectedDate < todayKey;
  const modalDefaultDeadline =
    scopeMode === "date"
      ? selectedDate < todayKey
        ? todayKey
        : selectedDate
      : "";

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    tasks.forEach((task) => task.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      if (tagFilter !== "all" && !task.tags.includes(tagFilter)) return false;
      if (q) {
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchDesc = (task.description || "").toLowerCase().includes(q);
        const matchTag = task.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchTag) return false;
      }
      return true;
    });
  }, [tasks, searchQuery, priorityFilter, tagFilter]);

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "DONE").length;
  const completionRate = totalCount
    ? Math.round((doneCount / totalCount) * 100)
    : 0;
  const isFetching = isTasksFetching || isCalendarFetching;
  const isInitialLoading = isLoading && fetchStatus !== "idle";
  const isSubmitting =
    createTaskMutation.isPending ||
    updateTaskMutation.isPending ||
    updateTaskStatusMutation.isPending;
  const isDeleting = deleteTaskMutation.isPending;
  const isAddingSubtask = addSubtaskMutation.isPending;
  const isUpdatingSubtask = updateSubtaskMutation.isPending;
  const isDeletingSubtask = deleteSubtaskMutation.isPending;
  const activeEditingTask = useMemo(() => {
    if (!editingTask) return null;
    return tasks.find((t) => t.id === editingTask.id) ?? editingTask;
  }, [editingTask, tasks]);
  const hasActiveFilters =
    searchQuery.trim() !== "" || priorityFilter !== "all" || tagFilter !== "all";
  const errorMessage =
    error instanceof Error
      ? error.message
      : "Please check your connection and try again.";

  // Calendar & Scope handlers
  const handlePrevMonth = () => {
    if (calendarMonth === 1) {
      setCalendarMonth(12);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 12) {
      setCalendarMonth(1);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleSelectDate = (dateKey: string) => {
    const [y, m] = dateKey.split("-").map(Number);
    if (y && m) {
      setCalendarYear(y);
      setCalendarMonth(m);
    }
    setSelectedDate(dateKey);
    setScopeMode("date");
    setPage(1);
  };

  const handleJumpToToday = () => {
    const [y, m] = todayKey.split("-").map(Number);
    setCalendarYear(y);
    setCalendarMonth(m);
    setSelectedDate(todayKey);
    setScopeMode("date");
    setPage(1);
  };

  const handleSelectNoDeadline = () => {
    setScopeMode("noDeadline");
    setPage(1);
  };

  const handleSelectThisWeek = () => {
    setScopeMode("week");
    setPage(1);
  };

  const handleSelectAllTasks = () => {
    setScopeMode("all");
    setPage(1);
  };

  const toggleCalendarOpen = () => {
    setIsCalendarOpen((prev) => !prev);
  };

  // Filters
  const clearFilters = () => {
    setSearchQuery("");
    setPriorityFilter("all");
    setTagFilter("all");
  };

  const handleRefetch = () => {
    refetchTasks();
    refetchCalendar();
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), pagination.pages);
    setPage(clamped);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Modal triggers (auto-redirect to today if user tries creating on a past date)
  const openCreateModal = (status: TaskStatus = "TODO") => {
    if (isPastSelectedDate) {
      handleJumpToToday();
      toast.info("Ngày quá khứ không thể tạo task mới — đã chuyển về hôm nay");
    }
    setEditingTask(null);
    setModalDefaultStatus(status);
    setModalOpen(true);
  };

  const openEditModal = (task: KanbanTask) => {
    setEditingTask(task);
    setModalDefaultStatus(task.status);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  // Create via POST /tasks; Edit via PUT /tasks/{id} (+ PUT /tasks/{id}/status if status changed)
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

  const requestDeleteTask = (taskId: string) => {
    const found = tasks.find((t) => t.id === taskId) ?? null;
    setDeletingTask(found);
  };

  const cancelDeleteTask = () => {
    if (!deleteTaskMutation.isPending) {
      setDeletingTask(null);
    }
  };

  const confirmDeleteTask = async () => {
    if (!deletingTask) return;
    const shouldStepBack =
      scopeMode === "all" && tasks.length <= 1 && page > 1;
    try {
      await deleteTaskMutation.mutateAsync(deletingTask.id);
      setDeletingTask(null);
      if (shouldStepBack) {
        setPage((prev) => Math.max(1, prev - 1));
      }
      toast.success("Task deleted successfully");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete task"));
    }
  };

  const handleAddSubtask = async (
    taskId: string,
    title: string
  ): Promise<TaskSubtask[] | TaskSubtask | null> => {
    try {
      const result = await addSubtaskMutation.mutateAsync({
        taskId,
        payload: {
          title,
          isCompleted: false,
        },
      });
      toast.success("Subtask added");
      if (result?.updatedTask) {
        return result.updatedTask.subtasks;
      }
      if (result?.createdSubtask) {
        return result.createdSubtask;
      }
      return null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to add subtask"));
      throw err;
    }
  };

  const handleUpdateSubtask = async (
    taskId: string,
    subtaskId: string,
    payload: { title: string; done: boolean }
  ): Promise<TaskSubtask[] | TaskSubtask | null> => {
    try {
      const result = await updateSubtaskMutation.mutateAsync({
        taskId,
        subtaskId,
        payload: {
          title: payload.title,
          isCompleted: payload.done,
        },
      });
      if (result?.updatedTask) {
        return result.updatedTask.subtasks;
      }
      if (result?.updatedSubtask) {
        return result.updatedSubtask;
      }
      return null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update subtask"));
      throw err;
    }
  };

  const handleDeleteSubtask = async (
    taskId: string,
    subtaskId: string
  ): Promise<TaskSubtask[] | null> => {
    try {
      const updatedTask = await deleteSubtaskMutation.mutateAsync({
        taskId,
        subtaskId,
      });
      toast.success("Subtask deleted");
      return updatedTask ? updatedTask.subtasks : null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete subtask"));
      throw err;
    }
  };

  const handleToggleCardSubtask = (taskId: string, subtask: TaskSubtask) => {
    updateSubtaskMutation.mutate(
      {
        taskId,
        subtaskId: subtask.id,
        payload: {
          title: subtask.title,
          isCompleted: !subtask.done,
        },
      },
      {
        onError: (err: unknown) => {
          toast.error(getApiErrorMessage(err, "Failed to update subtask"));
        },
      }
    );
  };

  const handleMoveStatus = (taskId: string, targetStatus: TaskStatus) => {
    const current = tasks.find((t) => t.id === taskId);
    if (!current || current.status === targetStatus) return;

    const targetColTitle =
      KANBAN_COLUMNS.find((c) => c.id === targetStatus)?.title || targetStatus;

    updateTaskStatusMutation.mutate(
      { id: taskId, status: targetStatus },
      {
        onSuccess: () => {
          toast.success(`Moved to ${targetColTitle}`);
        },
        onError: (err: unknown) => {
          toast.error(getApiErrorMessage(err, "Failed to update task status"));
        },
      }
    );
  };

  // Inline quick add (auto-redirects to today if on a past date)
  const openQuickAdd = (colId: TaskStatus) => {
    if (isPastSelectedDate) {
      handleJumpToToday();
      toast.info("Ngày quá khứ không thể tạo task mới — đã chuyển về hôm nay");
    }
    setQuickAddCol(colId);
    setQuickAddTitle("");
  };

  const cancelQuickAdd = () => {
    setQuickAddCol(null);
    setQuickAddTitle("");
  };

  const handleQuickAddSubmit = async () => {
    const trimmed = quickAddTitle.trim();
    if (!trimmed) {
      setQuickAddCol(null);
      return;
    }

    const targetCol = quickAddCol;
    const effectiveDateKey =
      scopeMode === "date"
        ? selectedDate < todayKey
          ? todayKey
          : selectedDate
        : undefined;
    try {
      const created = await createTaskMutation.mutateAsync({
        title: trimmed,
        priority: "MEDIUM",
        deadline: effectiveDateKey ? toIsoDeadline(effectiveDateKey) : undefined,
        tags: [],
      });
      if (created && targetCol && targetCol !== "TODO") {
        await updateTaskStatusMutation.mutateAsync({
          id: created.id,
          status: targetCol,
        });
      }
      setQuickAddTitle("");
      setQuickAddCol(null);
      toast.success("Task created successfully");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create task"));
    }
  };

  // Drag & Drop handlers
  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    taskId: string
  ) => {
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
    setDraggingTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverColumn(null);
  };

  const handleColumnDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    colId: TaskStatus
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleColumnDragLeave = (
    e: React.DragEvent<HTMLDivElement>,
    colId: TaskStatus
  ) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      if (dragOverColumn === colId) {
        setDragOverColumn(null);
      }
    }
  };

  const handleColumnDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetStatus: TaskStatus
  ) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData("text/plain") || draggingTaskId;
    setDraggingTaskId(null);
    setDragOverColumn(null);

    if (droppedId) {
      handleMoveStatus(droppedId, targetStatus);
    }
  };

  return {
    todayKey,
    calendarMonth,
    calendarYear,
    calendarCells,
    isCalendarLoading,
    isCalendarFetching,
    isCalendarOpen,
    toggleCalendarOpen,
    scopeMode,
    selectedDate,
    isPastSelectedDate,
    selectedDaySummary,
    noDeadlineCount,
    activeScopeLabel,
    modalDefaultDeadline,
    handlePrevMonth,
    handleNextMonth,
    handleSelectDate,
    handleJumpToToday,
    handleSelectNoDeadline,
    handleSelectThisWeek,
    handleSelectAllTasks,
    isFetching,
    isError,
    errorMessage,
    isInitialLoading,
    isSubmitting,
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
    handlePageChange,
    totalCount,
    doneCount,
    completionRate,
    hasActiveFilters,
    clearFilters,
    handleRefetch,
    draggingTaskId,
    dragOverColumn,
    handleDragStart,
    handleDragEnd,
    handleColumnDragOver,
    handleColumnDragLeave,
    handleColumnDrop,
    quickAddCol,
    quickAddTitle,
    setQuickAddTitle,
    openQuickAdd,
    cancelQuickAdd,
    handleQuickAddSubmit,
    modalOpen,
    editingTask: activeEditingTask,
    modalDefaultStatus,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveTask,
    isAddingSubtask,
    isUpdatingSubtask,
    isDeletingSubtask,
    handleAddSubtask,
    handleUpdateSubtask,
    handleDeleteSubtask,
    handleToggleCardSubtask,
    deletingTask,
    isDeleting,
    requestDeleteTask,
    cancelDeleteTask,
    confirmDeleteTask,
    handleMoveStatus,
  };
}

export type UseKanbanBoardReturn = ReturnType<typeof useKanbanBoard>;
