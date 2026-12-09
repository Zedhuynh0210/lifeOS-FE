"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { useMoveNotesFolderMutation } from "@/hooks/queries/use-notes-query";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type { MoveNotesTarget } from "@/types/note";

interface UseNoteMoveActionsParams {
  allFolders: CalendarNoteFolder[];
  onAfterMove?: (params: {
    targetFolderId: string | null;
    noteIds?: string[];
    sourceFolderId?: string | null;
  }) => void;
}

export function useNoteMoveActions({
  allFolders,
  onAfterMove,
}: UseNoteMoveActionsParams) {
  const moveNotesMutation = useMoveNotesFolderMutation();

  const [moveTarget, setMoveTarget] = useState<MoveNotesTarget | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedNoteIds([]);
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      if (prev) setSelectedNoteIds([]);
      return !prev;
    });
  };

  const toggleNoteSelection = (noteId: string) => {
    setSelectedNoteIds((prev) =>
      prev.includes(noteId)
        ? prev.filter((id) => id !== noteId)
        : [...prev, noteId]
    );
  };

  const selectAllVisibleNotes = (noteIds: string[]) => {
    setSelectedNoteIds(noteIds);
  };

  const clearSelectedNotes = () => {
    setSelectedNoteIds([]);
  };

  const openMoveSingleNote = (note: CalendarNoteItem) => {
    setMoveTarget({
      mode: "notes",
      noteIds: [note.id],
      sourceFolderId: note.folderId,
      title: `Move "${note.title}"`,
      subtitle: "Choose a destination folder for this note.",
      count: 1,
    });
  };

  const openMoveSelectedNotes = (sourceFolderId: string | null) => {
    if (selectedNoteIds.length === 0) return;
    const count = selectedNoteIds.length;
    setMoveTarget({
      mode: "notes",
      noteIds: [...selectedNoteIds],
      sourceFolderId,
      title: `Move ${count} selected ${count === 1 ? "note" : "notes"}`,
      subtitle: "Choose a destination folder for the selected notes.",
      count,
    });
  };

  const openMoveFolderNotes = (folder: CalendarNoteFolder, count: number) => {
    if (count <= 0) {
      toast.info(`"${folder.name}" has no active notes to move.`);
      return;
    }
    setMoveTarget({
      mode: "folder",
      sourceFolderId: folder.id,
      title: `Move all notes from "${folder.name}"`,
      subtitle: `All ${count} active ${count === 1 ? "note" : "notes"} in this folder will be moved.`,
      count,
    });
  };

  const closeMoveModal = () => {
    if (moveNotesMutation.isPending) return;
    setMoveTarget(null);
  };

  const handleConfirmMove = async (targetFolderId: string | null) => {
    if (!moveTarget) return;

    const payload =
      moveTarget.mode === "folder" && moveTarget.sourceFolderId
        ? { sourceFolderId: moveTarget.sourceFolderId, targetFolderId }
        : { noteIds: moveTarget.noteIds ?? [], targetFolderId };

    try {
      await moveNotesMutation.mutateAsync(payload);

      onAfterMove?.({
        targetFolderId,
        noteIds: moveTarget.noteIds,
        sourceFolderId: moveTarget.sourceFolderId,
      });

      const targetFolder = targetFolderId
        ? allFolders.find((f) => f.id === targetFolderId)
        : null;
      const destinationLabel = targetFolder
        ? `"${targetFolder.name}"`
        : "Unfiled";

      toast.success(
        moveTarget.count === 1
          ? `Moved note to ${destinationLabel}`
          : `Moved ${moveTarget.count} notes to ${destinationLabel}`
      );

      setMoveTarget(null);
      if (isSelectionMode) {
        exitSelectionMode();
      }
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to move notes"));
    }
  };

  return {
    moveTarget,
    isMovingNotes: moveNotesMutation.isPending,
    isSelectionMode,
    selectedNoteIds,
    toggleSelectionMode,
    exitSelectionMode,
    toggleNoteSelection,
    selectAllVisibleNotes,
    clearSelectedNotes,
    openMoveSingleNote,
    openMoveSelectedNotes,
    openMoveFolderNotes,
    closeMoveModal,
    handleConfirmMove,
  };
}
