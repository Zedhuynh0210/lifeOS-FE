"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useCreateMeetingTaskMutation,
  useDeleteMeetingTaskMutation,
  useMeetingTasksQuery,
  useUpdateMeetingTaskMutation,
} from "@/hooks/queries/use-meeting-tasks-query";
import type {
  CreateMeetingTaskPayload,
  MeetingTaskItem,
  MeetingTasksSummary,
  UpdateMeetingTaskPayload,
} from "@/types/meeting-task";
import type { TaskStatus } from "@/types/task";

const EMPTY_SUMMARY: MeetingTasksSummary = {
  total: 0,
  todo: 0,
  inProgress: 0,
  inReview: 0,
  done: 0,
  completionRate: 0,
};

export function useMeetingTasks(meetingId: string, enabled: boolean) {
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "">("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<MeetingTaskItem | null>(null);
  const [deletingTask, setDeletingTask] = useState<MeetingTaskItem | null>(null);

  const filters = useMemo(
    () => ({
      ...(assigneeFilter ? { assigneeId: assigneeFilter } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
    }),
    [assigneeFilter, statusFilter]
  );

  const tasksQuery = useMeetingTasksQuery(meetingId, filters, enabled);
  const createMutation = useCreateMeetingTaskMutation(meetingId);
  const updateMutation = useUpdateMeetingTaskMutation(meetingId);
  const deleteMutation = useDeleteMeetingTaskMutation(meetingId);

  const tasks = tasksQuery.data?.tasks ?? [];
  const summary = tasksQuery.data?.summary ?? EMPTY_SUMMARY;

  const openCreateModal = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const openEditModal = (task: MeetingTaskItem) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (createMutation.isPending || updateMutation.isPending) return;
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleCreateTask = async (payload: CreateMeetingTaskPayload) => {
    try {
      await createMutation.mutateAsync(payload);
      setIsFormOpen(false);
      toast.success("Task assigned and synced to member's Kanban & Calendar");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to assign task"));
      throw err;
    }
  };

  const handleUpdateTask = async (
    taskId: string,
    payload: UpdateMeetingTaskPayload
  ) => {
    try {
      await updateMutation.mutateAsync({ taskId, payload });
      setIsFormOpen(false);
      setEditingTask(null);
      toast.success("Meeting task updated");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update meeting task"));
      throw err;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask || deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync(deletingTask.id);
      setDeletingTask(null);
      toast.success("Meeting task deleted");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete meeting task"));
    }
  };

  const handleAiAnalyzePlaceholder = (task: MeetingTaskItem) => {
    toast.info(`AI analysis for "${task.title}" will be enabled in the next step.`);
  };

  return {
    tasks,
    summary,
    assigneeFilter,
    setAssigneeFilter,
    statusFilter,
    setStatusFilter,
    hasActiveFilters: Boolean(assigneeFilter || statusFilter),
    clearFilters: () => {
      setAssigneeFilter("");
      setStatusFilter("");
    },
    isLoading: tasksQuery.isLoading && tasksQuery.fetchStatus !== "idle",
    isFetching: tasksQuery.isFetching,
    isError: tasksQuery.isError,
    errorMessage:
      tasksQuery.error instanceof Error
        ? tasksQuery.error.message
        : "Failed to load meeting tasks.",
    refetch: () => void tasksQuery.refetch(),
    isFormOpen,
    editingTask,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    openCreateModal,
    openEditModal,
    closeFormModal,
    handleCreateTask,
    handleUpdateTask,
    deletingTask,
    isDeleting: deleteMutation.isPending,
    requestDeleteTask: (task: MeetingTaskItem) => setDeletingTask(task),
    closeDeleteModal: () => {
      if (!deleteMutation.isPending) setDeletingTask(null);
    },
    handleConfirmDelete,
    handleAiAnalyzePlaceholder,
  };
}

export type UseMeetingTasksReturn = ReturnType<typeof useMeetingTasks>;
