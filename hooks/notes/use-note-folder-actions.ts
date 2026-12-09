"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useCreateNoteFolderMutation,
  useDeleteNoteFolderMutation,
  useRestoreNoteFolderMutation,
  useUpdateNoteFolderMutation,
} from "@/hooks/queries/use-note-folders-query";
import { calendarDateStore } from "@/store/calendar-date-store";
import type { CalendarNoteFolder } from "@/types/calendar";
import type { NoteFolderFormPayload } from "@/types/note";

interface UseNoteFolderActionsParams {
  selectedDate: string;
  todayKey: string;
  isPastSelectedDate: boolean;
}

export function useNoteFolderActions({
  selectedDate,
  todayKey,
  isPastSelectedDate,
}: UseNoteFolderActionsParams) {
  const createNoteFolderMutation = useCreateNoteFolderMutation();
  const updateNoteFolderMutation = useUpdateNoteFolderMutation();
  const deleteNoteFolderMutation = useDeleteNoteFolderMutation();
  const restoreNoteFolderMutation = useRestoreNoteFolderMutation();

  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] =
    useState<CalendarNoteFolder | null>(null);

  const openCreateFolderModal = () => {
    if (isPastSelectedDate) {
      calendarDateStore.jumpToToday();
      toast.info("Cannot create folders on past dates — switched to today");
    } else if (selectedDate !== todayKey) {
      calendarDateStore.jumpToToday();
      toast.info("Folders are created on today's date — switched to today");
    }
    setEditingFolder(null);
    setFolderModalOpen(true);
  };

  const openEditFolderModal = (folder: CalendarNoteFolder) => {
    setEditingFolder(folder);
    setFolderModalOpen(true);
  };

  const closeFolderModal = () => {
    setFolderModalOpen(false);
    setEditingFolder(null);
  };

  const handleSaveFolder = async (
    payload: NoteFolderFormPayload,
    existingId?: string
  ) => {
    if (existingId) {
      try {
        await updateNoteFolderMutation.mutateAsync({
          id: existingId,
          payload: { name: payload.name, color: payload.color },
        });
        toast.success("Folder updated successfully");
        closeFolderModal();
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to update folder"));
        throw err;
      }
      return;
    }

    try {
      await createNoteFolderMutation.mutateAsync({
        name: payload.name,
        color: payload.color,
      });
      toast.success("Folder created successfully");
      closeFolderModal();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create folder"));
      throw err;
    }
  };

  const deleteFolderWithUndo = async (
    targetId: string,
    targetTitle: string
  ) => {
    await deleteNoteFolderMutation.mutateAsync(targetId);
    toast.success(`"${targetTitle}" moved to Trash`, {
      duration: 6000,
      classNames: { actionButton: "toast-restore-btn" },
      action: {
        label: "Restore",
        onClick: () => {
          restoreNoteFolderMutation
            .mutateAsync(targetId)
            .then(() => {
              toast.success(`Restored "${targetTitle}"`);
            })
            .catch((err: unknown) => {
              toast.error(
                getApiErrorMessage(err, "Failed to restore folder")
              );
            });
        },
      },
    });
  };

  return {
    folderModalOpen,
    editingFolder,
    isSavingFolder:
      createNoteFolderMutation.isPending || updateNoteFolderMutation.isPending,
    isDeletingFolder: deleteNoteFolderMutation.isPending,
    openCreateFolderModal,
    openEditFolderModal,
    closeFolderModal,
    handleSaveFolder,
    deleteFolderWithUndo,
  };
}
