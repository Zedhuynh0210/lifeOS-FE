"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useCreateNoteMutation,
  useToggleNotePinMutation,
  useUploadNoteAttachmentMutation,
} from "@/hooks/queries/use-notes-query";
import type { CalendarNoteItem } from "@/types/calendar";
import type { NoteFormPayload } from "@/types/note";

interface UseNoteItemsActionsParams {
  selectedDate: string;
}

export function useNoteItemsActions({
  selectedDate,
}: UseNoteItemsActionsParams) {
  const createNoteMutation = useCreateNoteMutation();
  const uploadAttachmentMutation = useUploadNoteAttachmentMutation();
  const toggleNotePinMutation = useToggleNotePinMutation();

  const [updatedNotes, setUpdatedNotes] = useState<
    Record<string, Partial<CalendarNoteItem>>
  >({});
  const [deletedNoteIds, setDeletedNoteIds] = useState<string[]>([]);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<CalendarNoteItem | null>(null);
  const [viewingNote, setViewingNote] = useState<CalendarNoteItem | null>(null);
  const [isBatchUploading, setIsBatchUploading] = useState(false);

  const openViewNoteModal = (note: CalendarNoteItem) => {
    setViewingNote(note);
  };

  const closeViewNoteModal = () => {
    setViewingNote(null);
  };

  const openCreateNoteModal = () => {
    setEditingNote(null);
    setNoteModalOpen(true);
  };

  const openEditNoteModal = (note: CalendarNoteItem) => {
    setEditingNote(note);
    setNoteModalOpen(true);
  };

  const closeNoteModal = () => {
    setNoteModalOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = async (
    payload: NoteFormPayload,
    existingId?: string
  ) => {
    const now = new Date().toISOString();

    if (existingId) {
      setUpdatedNotes((prev) => ({
        ...prev,
        [existingId]: {
          title: payload.title,
          content: payload.content,
          folderId: payload.folderId,
          tags: payload.tags,
          isPinned: payload.isPinned,
          updatedAt: now,
        },
      }));
      toast.success("Note saved");
      closeNoteModal();
      return;
    }

    try {
      const created = await createNoteMutation.mutateAsync({
        title: payload.title,
        content: payload.content,
        folderId: payload.folderId || undefined,
        date: selectedDate,
        tags: payload.tags,
        attachments: payload.attachments,
        isPinned: payload.isPinned,
        isArchived: payload.isArchived,
      });

      const pendingFiles = payload.pendingFiles ?? [];
      if (created?.id && pendingFiles.length > 0) {
        setIsBatchUploading(true);
        let failedCount = 0;
        for (const file of pendingFiles) {
          try {
            await uploadAttachmentMutation.mutateAsync({
              noteId: created.id,
              file,
            });
          } catch (uploadErr: unknown) {
            failedCount += 1;
            toast.error(
              getApiErrorMessage(
                uploadErr,
                `Failed to upload "${file.name}"`
              )
            );
          }
        }
        setIsBatchUploading(false);

        if (failedCount === 0) {
          toast.success(
            pendingFiles.length === 1
              ? "Note created with attachment"
              : `Note created with ${pendingFiles.length} attachments`
          );
        } else {
          toast.success("Note created (some attachments failed to upload)");
        }
      } else {
        toast.success("Note created successfully");
      }

      closeNoteModal();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to create note"));
      throw err;
    }
  };

  const handleUploadAttachment = async (
    noteId: string,
    file: File
  ): Promise<CalendarNoteItem | null> => {
    try {
      const result = await uploadAttachmentMutation.mutateAsync({
        noteId,
        file,
      });
      if (result.updatedNote) {
        const updatedNote = result.updatedNote;
        setEditingNote((prev) =>
          prev && prev.id === updatedNote.id ? updatedNote : prev
        );
      } else if (result.uploadedAttachment) {
        const uploaded = result.uploadedAttachment;
        setEditingNote((prev) =>
          prev && prev.id === noteId
            ? { ...prev, attachments: [...prev.attachments, uploaded] }
            : prev
        );
      }
      toast.success("Attachment uploaded successfully");
      return result.updatedNote ?? null;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to upload attachment"));
      throw err;
    }
  };

  const handleTogglePinNote = (note: CalendarNoteItem) => {
    const nextPinned = !note.isPinned;
    toggleNotePinMutation.mutate(
      { id: note.id, isPinned: nextPinned },
      {
        onError: (err: unknown) => {
          toast.error(getApiErrorMessage(err, "Failed to update pin status"));
        },
      }
    );
  };

  const deleteLocalNote = (id: string) => {
    setDeletedNoteIds((prev) => [...prev, id]);
    if (editingNote?.id === id) {
      closeNoteModal();
    }
    if (viewingNote?.id === id) {
      closeViewNoteModal();
    }
    toast.success("Note deleted");
  };

  return {
    updatedNotes,
    deletedNoteIds,
    viewingNote,
    openViewNoteModal,
    closeViewNoteModal,
    noteModalOpen,
    editingNote,
    isSavingNote: createNoteMutation.isPending || isBatchUploading,
    isUploadingAttachment:
      uploadAttachmentMutation.isPending || isBatchUploading,
    openCreateNoteModal,
    openEditNoteModal,
    closeNoteModal,
    handleSaveNote,
    handleUploadAttachment,
    handleTogglePinNote,
    deleteLocalNote,
  };
}
