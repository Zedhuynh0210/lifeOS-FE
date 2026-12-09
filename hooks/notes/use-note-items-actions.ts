"use client";

import { useState } from "react";
import { toast } from "sonner";
import { calendarDateStore } from "@/store/calendar-date-store";
import type { CalendarNoteItem } from "@/types/calendar";
import type { NoteFormPayload } from "@/types/note";

interface UseNoteItemsActionsParams {
  selectedDate: string;
  isPastSelectedDate: boolean;
}

export function useNoteItemsActions({
  selectedDate,
  isPastSelectedDate,
}: UseNoteItemsActionsParams) {
  const [localNotes, setLocalNotes] = useState<CalendarNoteItem[]>([]);
  const [updatedNotes, setUpdatedNotes] = useState<
    Record<string, Partial<CalendarNoteItem>>
  >({});
  const [deletedNoteIds, setDeletedNoteIds] = useState<string[]>([]);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<CalendarNoteItem | null>(null);

  const openCreateNoteModal = () => {
    if (isPastSelectedDate) {
      calendarDateStore.jumpToToday();
      toast.info("Cannot create notes on past dates — switched to today");
    }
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

  const handleSaveNote = (payload: NoteFormPayload, existingId?: string) => {
    const now = new Date().toISOString();
    if (existingId) {
      setUpdatedNotes((prev) => ({
        ...prev,
        [existingId]: { ...payload, updatedAt: now },
      }));
      toast.success("Note saved");
    } else {
      const created: CalendarNoteItem = {
        id: `local-note-${Date.now()}`,
        title: payload.title,
        content: payload.content,
        folderId: payload.folderId,
        date: selectedDate,
        tags: payload.tags,
        attachments: payload.attachments,
        isPinned: payload.isPinned,
        isArchived: payload.isArchived,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      };
      setLocalNotes((prev) => [created, ...prev]);
      toast.success("Note created");
    }
    closeNoteModal();
  };

  const handleTogglePinNote = (note: CalendarNoteItem) => {
    const nextPinned = !note.isPinned;
    setUpdatedNotes((prev) => ({
      ...prev,
      [note.id]: {
        ...(prev[note.id] ?? {}),
        isPinned: nextPinned,
        updatedAt: new Date().toISOString(),
      },
    }));
    toast.success(nextPinned ? "Note pinned" : "Note unpinned");
  };

  const handleToggleArchiveNote = (note: CalendarNoteItem) => {
    const nextArchived = !note.isArchived;
    setUpdatedNotes((prev) => ({
      ...prev,
      [note.id]: {
        ...(prev[note.id] ?? {}),
        isArchived: nextArchived,
        isPinned: nextArchived ? false : note.isPinned,
        updatedAt: new Date().toISOString(),
      },
    }));
    toast.success(nextArchived ? "Note archived" : "Note restored from archive");
  };

  const deleteLocalNote = (id: string) => {
    setDeletedNoteIds((prev) => [...prev, id]);
    if (editingNote?.id === id) {
      closeNoteModal();
    }
    toast.success("Note deleted");
  };

  return {
    localNotes,
    updatedNotes,
    deletedNoteIds,
    noteModalOpen,
    editingNote,
    openCreateNoteModal,
    openEditNoteModal,
    closeNoteModal,
    handleSaveNote,
    handleTogglePinNote,
    handleToggleArchiveNote,
    deleteLocalNote,
  };
}
