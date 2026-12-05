"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { KANBAN_COLUMNS } from "@/components/tasks/kanban-data";
import {
  DEFAULT_PAGE_LIMIT,
  buildClientPagination,
} from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import { toApiTaskPriority, toIsoDeadline } from "@/services/task";
import {
  useAddSubtaskMutation,
  useCreateTaskMutation,
  useDeleteSubtaskMutation,
  useDeleteTaskMutation,
  useKanbanTasksQuery,
  useUpdateSubtaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import { KanbanTask, TaskPriority, TaskStatus, TaskSubtask } from "@/types/task";

export type PriorityFilterValue = TaskPriority | "all";
export type TasksViewMode = "board" | "list";

export function useKanbanBoard() {
  const [page, setPage] = useState(1);

  const {
    data: paginatedData,
    isLoading,
    isFetching,
    fetchStatus,
    isError,
    error,
    refetch,
  } = useKanbanTasksQuery(page, DEFAULT_PAGE_LIMIT);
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
      buildClientPagination(tasks.length, page, DEFAULT_PAGE_LIMIT),
    [paginatedData, tasks.length, page]
  );

  // Filters & view state
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilterValue>("all");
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
  const [modalDefaultStatus, setModalDefaultStatus] = useState<TaskStatus>("TODO");

  // Delete Confirmation Modal
  const [deletingTask, setDeletingTask] = useState<KanbanTask | null>(null);

  // Dynamically extract unique tags from fetched tasks
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    tasks.forEach((task) => task.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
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
  const completionRate = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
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

  // Filters
  const clearFilters = () => {
    setSearchQuery("");
    setPriorityFilter("all");
    setTagFilter("all");
  };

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

  // Modal triggers
  const openCreateModal = (status: TaskStatus = "TODO") => {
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
      await createTaskMutation.mutateAsync(apiPayload);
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
    const shouldStepBack = tasks.length <= 1 && page > 1;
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

  // Inline quick add
  const openQuickAdd = (colId: TaskStatus) => {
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

    try {
      await createTaskMutation.mutateAsync({
        title: trimmed,
        priority: "MEDIUM",
        tags: [],
      });
      setQuickAddTitle("");
      setQuickAddCol(null);
      toast.success("Task created successfully");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create task"));
    }
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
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
