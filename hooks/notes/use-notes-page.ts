"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";
import { useNoteFoldersQuery } from "@/hooks/queries/use-note-folders-query";
import { useNotesQuery } from "@/hooks/queries/use-notes-query";
import { useNoteFolderActions } from "@/hooks/notes/use-note-folder-actions";
import { useNoteItemsActions } from "@/hooks/notes/use-note-items-actions";
import {
  computeFolderSummaries,
  filterFoldersForDate,
  filterScopedNotes,
  mergeNotes,
  selectScopedNotes,
} from "@/hooks/notes/notes-page-helpers";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type {
  NoteDeleteTarget,
  NotesDisplayMode,
  NoteWorkspaceScope,
} from "@/types/note";

export function useNotesPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { selectedDate, todayKey } = useCalendarDateStore();
  const isPastSelectedDate = selectedDate < todayKey;
  const foldersQuery = useNoteFoldersQuery(hasToken);
  const notesQuery = useNotesQuery({ page: 1, limit: 100 }, hasToken);
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);

  const folderActions = useNoteFolderActions({
    selectedDate,
    todayKey,
    isPastSelectedDate,
  });
  const noteActions = useNoteItemsActions({
    selectedDate,
  });

  const [scope, setScope] = useState<NoteWorkspaceScope>({ type: "folders" });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [displayMode, setDisplayMode] = useState<NotesDisplayMode>("grid");
  const [deleteTarget, setDeleteTarget] = useState<NoteDeleteTarget | null>(
    null
  );

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/notes");
    }
  }, [isMounted, hasToken, router]);

  const allActiveFolders = useMemo<CalendarNoteFolder[]>(() => {
    const serverFolders =
      foldersQuery.data ?? dayQuery.data?.noteFolders ?? [];
    const mergedMap = new Map<string, CalendarNoteFolder>();
    serverFolders.forEach((f) => mergedMap.set(f.id, f));
    return Array.from(mergedMap.values());
  }, [foldersQuery.data, dayQuery.data]);

  const activeFolderIds = useMemo(
    () => new Set(allActiveFolders.map((f) => f.id)),
    [allActiveFolders]
  );

  const allNotes = useMemo(
    () =>
      mergeNotes(
        notesQuery.data?.items ?? dayQuery.data?.notes ?? [],
        noteActions.updatedNotes,
        noteActions.deletedNoteIds,
        activeFolderIds
      ),
    [
      notesQuery.data,
      dayQuery.data,
      noteActions.updatedNotes,
      noteActions.deletedNoteIds,
      activeFolderIds,
    ]
  );

  const activeEditingNote = useMemo(() => {
    if (!noteActions.editingNote) return null;
    return (
      allNotes.find((n) => n.id === noteActions.editingNote?.id) ??
      noteActions.editingNote
    );
  }, [noteActions.editingNote, allNotes]);

  const activeViewingNote = useMemo(() => {
    if (!noteActions.viewingNote) return null;
    return (
      allNotes.find((n) => n.id === noteActions.viewingNote?.id) ??
      noteActions.viewingNote
    );
  }, [noteActions.viewingNote, allNotes]);

  const folders = useMemo(
    () => filterFoldersForDate(allActiveFolders, selectedDate),
    [allActiveFolders, selectedDate]
  );

  const activeNotes = allNotes;

  const { folderNoteCounts, folderPreviewNotes } = useMemo(
    () => computeFolderSummaries(activeNotes),
    [activeNotes]
  );

  const effectiveScope = useMemo<NoteWorkspaceScope>(() => {
    if (
      scope.type === "folder" &&
      !folders.some((f) => f.id === scope.folderId)
    ) {
      return { type: "folders" };
    }
    return scope;
  }, [scope, folders]);

  const activeFolder = useMemo(() => {
    if (effectiveScope.type !== "folder") return null;
    return folders.find((f) => f.id === effectiveScope.folderId) ?? null;
  }, [effectiveScope, folders]);

  const scopedNotes = useMemo(
    () => selectScopedNotes(effectiveScope, activeNotes, allNotes),
    [effectiveScope, activeNotes, allNotes]
  );

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    scopedNotes.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [scopedNotes]);

  const filteredNotes = useMemo(
    () => filterScopedNotes(scopedNotes, searchQuery, selectedTag),
    [scopedNotes, searchQuery, selectedTag]
  );

  const filteredFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q
      ? folders.filter((f) => f.name.toLowerCase().includes(q))
      : folders;
  }, [folders, searchQuery]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "folder") {
      try {
        await folderActions.deleteFolderWithUndo(
          deleteTarget.id,
          deleteTarget.title
        );
        if (scope.type === "folder" && scope.folderId === deleteTarget.id) {
          setScope({ type: "folders" });
        }
        setDeleteTarget(null);
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to delete folder"));
      }
      return;
    }

    noteActions.deleteLocalNote(deleteTarget.id);
    setDeleteTarget(null);
  };

  return {
    isCheckingAuth,
    selectedDate,
    isLoading:
      (foldersQuery.isLoading && foldersQuery.fetchStatus !== "idle") ||
      (notesQuery.isLoading && notesQuery.fetchStatus !== "idle") ||
      (dayQuery.isLoading && dayQuery.fetchStatus !== "idle"),
    isFetching:
      foldersQuery.isFetching || notesQuery.isFetching || dayQuery.isFetching,
    scope: effectiveScope,
    activeFolder,
    folders,
    filteredFolders,
    folderNoteCounts,
    folderPreviewNotes,
    counts: {
      folders: folders.length,
      all: activeNotes.length,
      pinned: activeNotes.filter((n) => n.isPinned).length,
      unfiled: activeNotes.filter((n) => !n.folderId).length,
      archived: allNotes.filter((n) => n.isArchived).length,
    },
    filteredNotes,
    pinnedNotes: activeNotes.filter((n) => n.isPinned).slice(0, 4),
    availableTags,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    displayMode,
    setDisplayMode,
    hasActiveFilters: searchQuery.trim() !== "" || selectedTag !== "all",
    clearFilters: () => {
      setSearchQuery("");
      setSelectedTag("all");
    },
    handleSelectScope: (next: NoteWorkspaceScope) => {
      setScope(next);
      setSelectedTag("all");
      setSearchQuery("");
    },
    handleOpenFolder: (folderId: string) => {
      setScope({ type: "folder", folderId });
      setSelectedTag("all");
      setSearchQuery("");
    },
    handleRefresh: () => {
      foldersQuery.refetch();
      notesQuery.refetch();
      dayQuery.refetch();
    },
    folderModalOpen: folderActions.folderModalOpen,
    editingFolder: folderActions.editingFolder,
    isSavingFolder: folderActions.isSavingFolder,
    isDeletingTarget: folderActions.isDeletingFolder,
    openCreateFolderModal: folderActions.openCreateFolderModal,
    openEditFolderModal: folderActions.openEditFolderModal,
    closeFolderModal: folderActions.closeFolderModal,
    handleSaveFolder: folderActions.handleSaveFolder,
    viewingNote: activeViewingNote,
    openViewNoteModal: noteActions.openViewNoteModal,
    closeViewNoteModal: noteActions.closeViewNoteModal,
    noteModalOpen: noteActions.noteModalOpen,
    editingNote: activeEditingNote,
    isSavingNote: noteActions.isSavingNote,
    isUploadingAttachment: noteActions.isUploadingAttachment,
    defaultFolderIdForNewNote:
      effectiveScope.type === "folder" ? effectiveScope.folderId : null,
    openCreateNoteModal: noteActions.openCreateNoteModal,
    openEditNoteModal: noteActions.openEditNoteModal,
    closeNoteModal: noteActions.closeNoteModal,
    handleSaveNote: noteActions.handleSaveNote,
    handleUploadAttachment: noteActions.handleUploadAttachment,
    handleTogglePinNote: noteActions.handleTogglePinNote,
    deleteTarget,
    requestDeleteFolder: (folder: CalendarNoteFolder) =>
      setDeleteTarget({
        kind: "folder",
        id: folder.id,
        title: folder.name,
        childCount: folderNoteCounts[folder.id] ?? 0,
      }),
    requestDeleteNote: (note: CalendarNoteItem) =>
      setDeleteTarget({ kind: "note", id: note.id, title: note.title }),
    cancelDelete: () => {
      if (!folderActions.isDeletingFolder) setDeleteTarget(null);
    },
    confirmDelete,
  };
}

export type UseNotesPageReturn = ReturnType<typeof useNotesPage>;
