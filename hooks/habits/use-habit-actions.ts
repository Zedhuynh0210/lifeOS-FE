"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { toVnDateInputValue } from "@/lib/date";
import {
  useCheckInHabitMutation,
  useCreateHabitMutation,
  useUpdateHabitMutation,
} from "@/hooks/queries/use-habits-query";
import {
  useDeleteHabitMutation,
  useRestoreHabitMutation,
} from "@/hooks/queries/use-habit-trash-query";
import type { HabitFormPayload, HabitItem } from "@/types/habit";

interface UseHabitActionsParams {
  selectedDate: string;
  todayKey: string;
  remainingCount: number;
  totalActiveCount: number;
  onClearViewingHabit: () => void;
}

export function useHabitActions({
  selectedDate,
  todayKey,
  remainingCount,
  totalActiveCount,
  onClearViewingHabit,
}: UseHabitActionsParams) {
  const checkInMutation = useCheckInHabitMutation();
  const createHabitMutation = useCreateHabitMutation();
  const updateHabitMutation = useUpdateHabitMutation();
  const deleteHabitMutation = useDeleteHabitMutation();
  const restoreHabitMutation = useRestoreHabitMutation();

  const [checkingInIds, setCheckingInIds] = useState<string[]>([]);
  const [recordedCheckInDates, setRecordedCheckInDates] = useState<
    Record<string, string[]>
  >({});
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitItem | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<HabitItem | null>(null);

  const isSavingHabit =
    createHabitMutation.isPending || updateHabitMutation.isPending;

  const handleToggleCheckInForDate = async (
    habit: HabitItem,
    targetDate: string
  ) => {
    if (!habit.isActive) {
      toast.info("Resume this habit first to log a check-in.");
      return;
    }
    if (targetDate > todayKey) {
      toast.error("Cannot check in habits for future dates.");
      return;
    }
    const createdDateKey = toVnDateInputValue(habit.createdAt);
    if (createdDateKey && targetDate < createdDateKey) {
      toast.error("Cannot check in a date before this habit was created.");
      return;
    }
    const recorded = recordedCheckInDates[habit.id] ?? [];
    const isWeekly = habit.frequency === "WEEKLY";
    const alreadyChecked =
      (targetDate === selectedDate &&
        (habit.isCheckedIn || habit.isWeeklyCompleted || habit.isCheckedInToday)) ||
      habit.checkedDates.includes(targetDate) ||
      recorded.includes(targetDate);
    if (alreadyChecked) {
      toast.info(
        isWeekly && habit.isWeeklyCompleted
          ? `"${habit.name}" is already completed for this week.`
          : `"${habit.name}" is already checked in for ${targetDate}.`
      );
      return;
    }
    if (checkingInIds.includes(habit.id)) return;

    setCheckingInIds((prev) => [...prev, habit.id]);
    try {
      const result = await checkInMutation.mutateAsync({
        id: habit.id,
        date: targetDate,
      });

      const isCompleted =
        result.progress !== undefined ? result.progress.isCompleted : true;

      if (isCompleted || isWeekly) {
        setRecordedCheckInDates((prev) => {
          const list = prev[habit.id] ?? [];
          if (list.includes(targetDate)) return prev;
          return { ...prev, [habit.id]: [...list, targetDate] };
        });
      }

      const unitShort = isWeekly ? "w" : "d";
      if (result.progress && !result.progress.isCompleted) {
        toast.success(
          isWeekly
            ? `Checked in "${habit.name}" · ${result.progress.count}/${result.progress.targetCount} this week`
            : `"${habit.name}" · ${result.progress.count}/${result.progress.targetCount}`
        );
      } else {
        const nextStreak = result.currentStreak ?? habit.currentStreak + 1;
        const willCompleteAll =
          targetDate === selectedDate &&
          remainingCount === 1 &&
          totalActiveCount > 0;

        if (willCompleteAll) {
          toast.success(
            `All habits completed! "${habit.name}" 🔥 ${nextStreak}${unitShort}`
          );
        } else {
          toast.success(
            isWeekly
              ? `Completed "${habit.name}" for this week · 🔥 ${nextStreak}${unitShort}`
              : `Checked in "${habit.name}" · 🔥 ${nextStreak}${unitShort}`
          );
        }
      }
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to check in habit"));
    } finally {
      setCheckingInIds((prev) => prev.filter((id) => id !== habit.id));
    }
  };

  const handleToggleCheckIn = (habit: HabitItem) => {
    void handleToggleCheckInForDate(habit, selectedDate);
  };

  const handleToggleActive = async (habit: HabitItem) => {
    const nextActive = !habit.isActive;
    try {
      await updateHabitMutation.mutateAsync({
        id: habit.id,
        payload: { isActive: nextActive },
      });
      toast.success(
        nextActive ? `Resumed "${habit.name}"` : `Paused "${habit.name}"`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update habit status"));
    }
  };

  const openCreateModal = () => {
    setEditingHabit(null);
    setEditorOpen(true);
  };

  const openEditModal = (habit: HabitItem) => {
    onClearViewingHabit();
    setEditingHabit(habit);
    setEditorOpen(true);
  };

  const closeEditorModal = () => {
    if (isSavingHabit) return;
    setEditorOpen(false);
    setEditingHabit(null);
  };

  const handleSaveHabit = async (
    payload: HabitFormPayload,
    existingId?: string
  ) => {
    if (existingId) {
      try {
        await updateHabitMutation.mutateAsync({
          id: existingId,
          payload: {
            name: payload.name,
            description: payload.description,
            iconFile: payload.iconFile ?? null,
            color: payload.color,
            frequency: payload.frequency,
            targetCount: payload.targetCount,
            isActive: payload.isActive,
          },
        });
        toast.success("Habit updated successfully");
        setEditorOpen(false);
        setEditingHabit(null);
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to update habit"));
        throw err;
      }
      return;
    }

    if (!payload.iconFile) {
      throw new Error("Please upload a habit icon image.");
    }

    try {
      await createHabitMutation.mutateAsync({
        name: payload.name,
        description: payload.description,
        iconFile: payload.iconFile,
        color: payload.color,
        frequency: payload.frequency,
        targetCount: payload.targetCount,
      });
      toast.success(`Created habit "${payload.name}"`);
      setEditorOpen(false);
      setEditingHabit(null);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create habit"));
      throw err;
    }
  };

  const confirmDeleteHabit = async () => {
    if (!deletingHabit || deleteHabitMutation.isPending) return;
    const removed = deletingHabit;
    try {
      await deleteHabitMutation.mutateAsync(removed.id);
      onClearViewingHabit();
      setDeletingHabit(null);

      toast.success(`"${removed.name}" moved to Trash`, {
        duration: 6000,
        classNames: { actionButton: "toast-restore-btn" },
        action: {
          label: "Restore",
          onClick: () => {
            restoreHabitMutation
              .mutateAsync(removed.id)
              .then(() => {
                toast.success(`Restored "${removed.name}"`);
              })
              .catch((err: unknown) => {
                toast.error(
                  getApiErrorMessage(err, "Failed to restore habit")
                );
              });
          },
        },
      });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete habit"));
    }
  };

  return {
    checkingInIds,
    recordedCheckInDates,
    editorOpen,
    editingHabit,
    isSavingHabit,
    isDeletingHabit: deleteHabitMutation.isPending,
    openCreateModal,
    openEditModal,
    closeEditorModal,
    handleSaveHabit,
    deletingHabit,
    requestDeleteHabit: (habit: HabitItem) => setDeletingHabit(habit),
    cancelDeleteHabit: () => {
      if (!deleteHabitMutation.isPending) setDeletingHabit(null);
    },
    confirmDeleteHabit,
    handleToggleCheckIn,
    handleToggleCheckInForDate,
    handleToggleActive,
  };
}
