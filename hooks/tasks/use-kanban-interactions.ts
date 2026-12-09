"use client";

import { useState } from "react";
import { toast } from "sonner";
import { KANBAN_COLUMNS } from "@/components/tasks/kanban-data";
import { getApiErrorMessage } from "@/lib/axios";
import { toIsoDeadline } from "@/services/task";
import type { GlobalTaskScopeMode } from "@/store/calendar-date-store";
import type { KanbanTask, TaskStatus } from "@/types/task";

interface UseKanbanInteractionsParams {
  tasks: KanbanTask[];
  scopeMode: GlobalTaskScopeMode;
  selectedDate: string;
  todayKey: string;
  isPastSelectedDate: boolean;
  onJumpToToday: () => void;
  createTask: (payload: {
    title: string;
    priority: string;
    deadline?: string;
    tags: string[];
  }) => Promise<KanbanTask | null>;
  updateTaskStatus: (vars: { id: string; status: TaskStatus }) => Promise<unknown>;
  mutateTaskStatus: (
    vars: { id: string; status: TaskStatus },
    callbacks: { onSuccess: () => void; onError: (err: unknown) => void }
  ) => void;
}

export function useKanbanInteractions({
  tasks,
  scopeMode,
  selectedDate,
  todayKey,
  isPastSelectedDate,
  onJumpToToday,
  createTask,
  updateTaskStatus,
  mutateTaskStatus,
}: UseKanbanInteractionsParams) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [quickAddCol, setQuickAddCol] = useState<TaskStatus | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState("");

  const handleMoveStatus = (taskId: string, targetStatus: TaskStatus) => {
    const current = tasks.find((t) => t.id === taskId);
    if (!current || current.status === targetStatus) return;

    const targetColTitle =
      KANBAN_COLUMNS.find((c) => c.id === targetStatus)?.title || targetStatus;

    mutateTaskStatus(
      { id: taskId, status: targetStatus },
      {
        onSuccess: () => toast.success(`Moved to ${targetColTitle}`),
        onError: (err: unknown) =>
          toast.error(getApiErrorMessage(err, "Failed to update task status")),
      }
    );
  };

  const openQuickAdd = (colId: TaskStatus) => {
    if (isPastSelectedDate) {
      onJumpToToday();
      toast.info("Cannot create tasks on past dates — switched to today");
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
      const created = await createTask({
        title: trimmed,
        priority: "MEDIUM",
        deadline: effectiveDateKey
          ? toIsoDeadline(effectiveDateKey)
          : undefined,
        tags: [],
      });
      if (created && targetCol && targetCol !== "TODO") {
        await updateTaskStatus({ id: created.id, status: targetCol });
      }
      setQuickAddTitle("");
      setQuickAddCol(null);
      toast.success("Task created successfully");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create task"));
    }
  };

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
    if (dragOverColumn !== colId) setDragOverColumn(colId);
  };

  const handleColumnDragLeave = (
    e: React.DragEvent<HTMLDivElement>,
    colId: TaskStatus
  ) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      if (dragOverColumn === colId) setDragOverColumn(null);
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
    if (droppedId) handleMoveStatus(droppedId, targetStatus);
  };

  return {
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
    handleMoveStatus,
  };
}
