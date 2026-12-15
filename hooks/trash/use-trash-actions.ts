"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  usePurgeTaskMutation,
  useRestoreTaskMutation,
} from "@/hooks/queries/use-kanban-tasks-query";
import { useRestoreNotificationMutation } from "@/hooks/queries/use-notifications-query";
import {
  usePurgeNoteMutation,
  useRestoreNoteMutation,
} from "@/hooks/queries/use-note-trash-query";
import {
  usePurgeHabitMutation,
  useRestoreHabitMutation,
} from "@/hooks/queries/use-habit-trash-query";
import {
  usePurgeExpenseMutation,
  useRestoreExpenseMutation,
} from "@/hooks/queries/use-expense-trash-query";
import type { TrashItem } from "@/types/trash";

interface UseTrashActionsParams {
  displayedCount: number;
  page: number;
  onStepBackPage: () => void;
}

export function useTrashActions({
  displayedCount,
  page,
  onStepBackPage,
}: UseTrashActionsParams) {
  const restoreTaskMutation = useRestoreTaskMutation();
  const purgeTaskMutation = usePurgeTaskMutation();
  const restoreNotificationMutation = useRestoreNotificationMutation();
  const restoreNoteMutation = useRestoreNoteMutation();
  const purgeNoteMutation = usePurgeNoteMutation();
  const restoreHabitMutation = useRestoreHabitMutation();
  const purgeHabitMutation = usePurgeHabitMutation();
  const restoreExpenseMutation = useRestoreExpenseMutation();
  const purgeExpenseMutation = usePurgeExpenseMutation();

  const [restoringTarget, setRestoringTarget] = useState<TrashItem | null>(
    null
  );
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [purgingTarget, setPurgingTarget] = useState<TrashItem | null>(null);
  const [purgingId, setPurgingId] = useState<string | null>(null);

  const isRestoring =
    restoreTaskMutation.isPending ||
    restoreNotificationMutation.isPending ||
    restoreNoteMutation.isPending ||
    restoreHabitMutation.isPending ||
    restoreExpenseMutation.isPending;

  const isPurging =
    purgeTaskMutation.isPending ||
    purgeNoteMutation.isPending ||
    purgeHabitMutation.isPending ||
    purgeExpenseMutation.isPending;

  const confirmRestoreItem = async () => {
    if (!restoringTarget) return;

    setRestoringId(restoringTarget.id);
    const shouldStepBack = displayedCount <= 1 && page > 1;
    try {
      if (restoringTarget.type === "task") {
        await restoreTaskMutation.mutateAsync(restoringTarget.id);
        toast.success("Task restored to To Do");
      } else if (restoringTarget.type === "notification") {
        await restoreNotificationMutation.mutateAsync(restoringTarget.id);
        toast.success("Notification restored");
      } else if (restoringTarget.type === "note") {
        await restoreNoteMutation.mutateAsync(restoringTarget.id);
        toast.success("Note restored");
      } else if (restoringTarget.type === "habit") {
        await restoreHabitMutation.mutateAsync(restoringTarget.id);
        toast.success("Habit restored");
      } else if (restoringTarget.type === "expense") {
        await restoreExpenseMutation.mutateAsync(restoringTarget.id);
        toast.success("Transaction restored");
      }

      setRestoringTarget(null);
      if (shouldStepBack) onStepBackPage();
    } catch (err: unknown) {
      const fallbackMsg =
        restoringTarget.type === "notification"
          ? "Failed to restore notification"
          : restoringTarget.type === "note"
            ? "Failed to restore note"
            : restoringTarget.type === "habit"
              ? "Failed to restore habit"
              : restoringTarget.type === "expense"
                ? "Failed to restore transaction"
                : "Failed to restore task";
      toast.error(getApiErrorMessage(err, fallbackMsg));
    } finally {
      setRestoringId(null);
    }
  };

  const confirmPurgeItem = async () => {
    if (!purgingTarget) return;

    setPurgingId(purgingTarget.id);
    const shouldStepBack = displayedCount <= 1 && page > 1;
    try {
      if (purgingTarget.type === "task") {
        await purgeTaskMutation.mutateAsync(purgingTarget.id);
        toast.success("Task permanently removed from Trash");
      } else if (purgingTarget.type === "note") {
        await purgeNoteMutation.mutateAsync(purgingTarget.id);
        toast.success("Note permanently removed from Trash");
      } else if (purgingTarget.type === "habit") {
        await purgeHabitMutation.mutateAsync(purgingTarget.id);
        toast.success("Habit permanently removed from Trash");
      } else if (purgingTarget.type === "expense") {
        await purgeExpenseMutation.mutateAsync(purgingTarget.id);
        toast.success("Transaction permanently removed from Trash");
      }

      setPurgingTarget(null);
      if (shouldStepBack) onStepBackPage();
    } catch (err: unknown) {
      const fallbackMsg =
        purgingTarget.type === "note"
          ? "Failed to permanently delete note"
          : purgingTarget.type === "habit"
            ? "Failed to permanently delete habit"
            : purgingTarget.type === "expense"
              ? "Failed to permanently delete transaction"
              : "Failed to permanently delete task";
      toast.error(getApiErrorMessage(err, fallbackMsg));
    } finally {
      setPurgingId(null);
    }
  };

  return {
    restoringId,
    restoringTarget,
    isRestoring,
    requestRestoreItem: (item: TrashItem) => {
      if (
        item.type !== "task" &&
        item.type !== "notification" &&
        item.type !== "note" &&
        item.type !== "habit" &&
        item.type !== "expense"
      ) {
        toast.info(
          `Restore for ${item.type} items will be enabled once its API is ready.`
        );
        return;
      }
      setRestoringTarget(item);
    },
    cancelRestoreItem: () => {
      if (!isRestoring) setRestoringTarget(null);
    },
    confirmRestoreItem,
    purgingId,
    purgingTarget,
    isPurging,
    requestPurgeItem: (item: TrashItem) => {
      if (
        item.type !== "task" &&
        item.type !== "note" &&
        item.type !== "habit" &&
        item.type !== "expense"
      ) {
        return;
      }
      setPurgingTarget(item);
    },
    cancelPurgeItem: () => {
      if (!isPurging) setPurgingTarget(null);
    },
    confirmPurgeItem,
  };
}
