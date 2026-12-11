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
    const alreadyChecked =
      (targetDate === selectedDate && habit.isCheckedIn) ||
      habit.checkedDates.includes(targetDate) ||
      recorded.includes(targetDate);
    if (alreadyChecked) {
      toast.info(`"${habit.name}" is already checked in for ${targetDate}.`);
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

      if (isCompleted) {
        setRecordedCheckInDates((prev) => {
          const list = prev[habit.id] ?? [];
          if (list.includes(targetDate)) return prev;
          return { ...prev, [habit.id]: [...list, targetDate] };
        });
      }

      if (result.progress && !result.progress.isCompleted) {
        toast.success(
          `"${habit.name}" · ${result.progress.count}/${result.progress.targetCount}`
        );
      } else {
        const nextStreak = result.currentStreak ?? habit.currentStreak + 1;
        const willCompleteAll =
          targetDate === selectedDate &&
          remainingCount === 1 &&
          totalActiveCount > 0;

        if (willCompleteAll) {
          toast.success(
            `All habits completed! "${habit.name}" 🔥 ${nextStreak}d`
          );
        } else {
          toast.success(`Checked in "${habit.name}" · 🔥 ${nextStreak}d`);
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

  const confirmDeleteHabit = () => {
    if (!deletingHabit) return;
    toast.info("Delete Habit API will be connected in the next step.");
    setDeletingHabit(null);
  };

  return {
    checkingInIds,
    recordedCheckInDates,
    editorOpen,
    editingHabit,
    isSavingHabit,
    openCreateModal,
    openEditModal,
    closeEditorModal,
    handleSaveHabit,
    deletingHabit,
    requestDeleteHabit: (habit: HabitItem) => setDeletingHabit(habit),
    cancelDeleteHabit: () => setDeletingHabit(null),
    confirmDeleteHabit,
    handleToggleCheckIn,
    handleToggleCheckInForDate,
    handleToggleActive,
  };
}
