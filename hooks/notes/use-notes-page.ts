"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getCookie } from "@/lib/cookies";
import { toVnDateInputValue } from "@/lib/date";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";
import {
  useCreateNoteFolderMutation,
  useDeleteNoteFolderMutation,
  useNoteFoldersQuery,
  useRestoreNoteFolderMutation,
  useUpdateNoteFolderMutation,
} from "@/hooks/queries/use-note-folders-query";
import { calendarDateStore } from "@/store/calendar-date-store";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type {
  NoteDeleteTarget,
  NoteFolderFormPayload,
  NoteFormPayload,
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
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);
  const createNoteFolderMutation = useCreateNoteFolderMutation();
  const updateNoteFolderMutation = useUpdateNoteFolderMutation();
  const deleteNoteFolderMutation = useDeleteNoteFolderMutation();
  const restoreNoteFolderMutation = useRestoreNoteFolderMutation();

  // Navigation & filter state
  const [scope, setScope] = useState<NoteWorkspaceScope>({ type: "folders" });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [displayMode, setDisplayMode] = useState<NotesDisplayMode>("grid");

  // Interactive local workspace overrides for note endpoints not yet wired
  const [localNotes, setLocalNotes] = useState<CalendarNoteItem[]>([]);
  const [updatedNotes, setUpdatedNotes] = useState<
    Record<string, Partial<CalendarNoteItem>>
  >({});
  const [deletedNoteIds, setDeletedNoteIds] = useState<string[]>([]);

  // Modals state
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] =
    useState<CalendarNoteFolder | null>(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<CalendarNoteItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NoteDeleteTarget | null>(
    null
  );

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/notes");
    }
  }, [isMounted, hasToken, router]);

  // All active folders from GET /note-folders (fallback to calendar/day)
  const allActiveFolders = useMemo<CalendarNoteFolder[]>(() => {
    const serverFolders =
      foldersQuery.data ?? dayQuery.data?.noteFolders ?? [];
    const mergedMap = new Map<string, CalendarNoteFolder>();

    serverFolders.forEach((f) => {
      mergedMap.set(f.id, f);
    });

    return Array.from(mergedMap.values());
  }, [foldersQuery.data, dayQuery.data]);

  const activeFolderIds = useMemo(
    () => new Set(allActiveFolders.map((f) => f.id)),
    [allActiveFolders]
  );

  // Merge server notes for selectedDate + local notes created on selectedDate
  const allNotes = useMemo<CalendarNoteItem[]>(() => {
    const serverNotes = dayQuery.data?.notes ?? [];
    const mergedMap = new Map<string, CalendarNoteItem>();

    const applyPatch = (note: CalendarNoteItem): CalendarNoteItem => {
      const patched = { ...note, ...(updatedNotes[note.id] ?? {}) };
      if (patched.folderId && !activeFolderIds.has(patched.folderId)) {
        return { ...patched, folderId: null };
      }
      return patched;
    };

    serverNotes.forEach((n) => {
      if (deletedNoteIds.includes(n.id)) return;
      mergedMap.set(n.id, applyPatch(n));
    });
    localNotes.forEach((n) => {
      if (deletedNoteIds.includes(n.id)) return;
      const noteDateKey = toVnDateInputValue(n.date);
      if (noteDateKey && noteDateKey !== selectedDate) return;
      mergedMap.set(n.id, applyPatch(n));
    });

    return Array.from(mergedMap.values()).sort((a, b) => {
      if (a.isPinned !== b.isPinned) return Number(b.isPinned) - Number(a.isPinned);
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }, [
    dayQuery.data,
    localNotes,
    updatedNotes,
    deletedNoteIds,
    activeFolderIds,
    selectedDate,
  ]);

  // Filter Note Folders strictly by the selected Calendar date
  // (created on selectedDate OR containing notes scheduled on selectedDate)
  const folders = useMemo<CalendarNoteFolder[]>(() => {
    const folderIdsWithNotes = new Set<string>();
    allNotes.forEach((n) => {
      if (n.folderId) folderIdsWithNotes.add(n.folderId);
    });

    return allActiveFolders.filter((folder) => {
      const folderDateKey = toVnDateInputValue(folder.createdAt);
      if (folderDateKey === selectedDate) return true;
      if (folderIdsWithNotes.has(folder.id)) return true;
      return false;
    });
  }, [allActiveFolders, allNotes, selectedDate]);

  const activeNotes = useMemo(
    () => allNotes.filter((n) => !n.isArchived),
    [allNotes]
  );

  const folderNoteCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activeNotes.forEach((n) => {
      if (n.folderId) {
        counts[n.folderId] = (counts[n.folderId] ?? 0) + 1;
      }
    });
    return counts;
  }, [activeNotes]);

  const folderPreviewNotes = useMemo(() => {
    const map: Record<string, CalendarNoteItem[]> = {};
    activeNotes.forEach((n) => {
      if (!n.folderId) return;
      if (!map[n.folderId]) map[n.folderId] = [];
      if (map[n.folderId].length < 3) {
        map[n.folderId].push(n);
      }
    });
    return map;
  }, [activeNotes]);

  const counts = useMemo(
    () => ({
      folders: folders.length,
      all: activeNotes.length,
      pinned: activeNotes.filter((n) => n.isPinned).length,
      unfiled: activeNotes.filter((n) => !n.folderId).length,
      archived: allNotes.filter((n) => n.isArchived).length,
    }),
    [folders.length, activeNotes, allNotes]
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

  const scopedNotes = useMemo(() => {
    switch (effectiveScope.type) {
      case "folder":
        return activeNotes.filter(
          (n) => n.folderId === effectiveScope.folderId
        );
      case "pinned":
        return activeNotes.filter((n) => n.isPinned);
      case "unfiled":
        return activeNotes.filter((n) => !n.folderId);
      case "archived":
        return allNotes.filter((n) => n.isArchived);
      case "all":
      case "folders":
      default:
        return activeNotes;
    }
  }, [effectiveScope, activeNotes, allNotes]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    scopedNotes.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [scopedNotes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedNotes.filter((n) => {
      if (selectedTag !== "all" && !n.tags.includes(selectedTag)) return false;
      if (q) {
        const inTitle = n.title.toLowerCase().includes(q);
        const inContent = n.content.toLowerCase().includes(q);
        const inTags = n.tags.some((t) => t.toLowerCase().includes(q));
        if (!inTitle && !inContent && !inTags) return false;
      }
      return true;
    });
  }, [scopedNotes, searchQuery, selectedTag]);

  const filteredFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return folders;
    return folders.filter((f) => f.name.toLowerCase().includes(q));
  }, [folders, searchQuery]);

  const hasActiveFilters = searchQuery.trim() !== "" || selectedTag !== "all";

  // Scope navigation
  const handleSelectScope = (next: NoteWorkspaceScope) => {
    setScope(next);
    setSelectedTag("all");
    setSearchQuery("");
  };

  const handleOpenFolder = (folderId: string) => {
    setScope({ type: "folder", folderId });
    setSelectedTag("all");
    setSearchQuery("");
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTag("all");
  };

  // Folder CRUD (guard past/non-today dates just like Tasks)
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
          payload: {
            name: payload.name,
            color: payload.color,
          },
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

  // Note CRUD
  const defaultFolderIdForNewNote =
    effectiveScope.type === "folder" ? effectiveScope.folderId : null;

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
        [existingId]: {
          ...payload,
          updatedAt: now,
        },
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

  // Delete confirmation
  const requestDeleteFolder = (folder: CalendarNoteFolder) => {
    setDeleteTarget({
      kind: "folder",
      id: folder.id,
      title: folder.name,
      childCount: folderNoteCounts[folder.id] ?? 0,
    });
  };

  const requestDeleteNote = (note: CalendarNoteItem) => {
    setDeleteTarget({
      kind: "note",
      id: note.id,
      title: note.title,
    });
  };

  const cancelDelete = () => {
    if (!deleteNoteFolderMutation.isPending) {
      setDeleteTarget(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "folder") {
      const targetId = deleteTarget.id;
      const targetTitle = deleteTarget.title;
      try {
        await deleteNoteFolderMutation.mutateAsync(targetId);
        if (scope.type === "folder" && scope.folderId === targetId) {
          setScope({ type: "folders" });
        }
        setDeleteTarget(null);
        toast.success(`"${targetTitle}" moved to Trash`, {
          duration: 6000,
          classNames: {
            actionButton: "toast-restore-btn",
          },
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
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Failed to delete folder"));
      }
      return;
    }

    setDeletedNoteIds((prev) => [...prev, deleteTarget.id]);
    if (editingNote?.id === deleteTarget.id) {
      closeNoteModal();
    }
    toast.success("Note deleted");
    setDeleteTarget(null);
  };

  const handleRefresh = () => {
    foldersQuery.refetch();
    dayQuery.refetch();
  };

  return {
    isCheckingAuth,
    selectedDate,
    isLoading:
      (foldersQuery.isLoading && foldersQuery.fetchStatus !== "idle") ||
      (dayQuery.isLoading && dayQuery.fetchStatus !== "idle"),
    isFetching: foldersQuery.isFetching || dayQuery.isFetching,
    scope: effectiveScope,
    activeFolder,
    folders,
    filteredFolders,
    folderNoteCounts,
    folderPreviewNotes,
    counts,
    filteredNotes,
    pinnedNotes: activeNotes.filter((n) => n.isPinned).slice(0, 4),
    availableTags,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    displayMode,
    setDisplayMode,
    hasActiveFilters,
    clearFilters,
    handleSelectScope,
    handleOpenFolder,
    handleRefresh,
    folderModalOpen,
    editingFolder,
    isSavingFolder:
      createNoteFolderMutation.isPending || updateNoteFolderMutation.isPending,
    isDeletingTarget: deleteNoteFolderMutation.isPending,
    openCreateFolderModal,
    openEditFolderModal,
    closeFolderModal,
    handleSaveFolder,
    noteModalOpen,
    editingNote,
    defaultFolderIdForNewNote,
    openCreateNoteModal,
    openEditNoteModal,
    closeNoteModal,
    handleSaveNote,
    handleTogglePinNote,
    handleToggleArchiveNote,
    deleteTarget,
    requestDeleteFolder,
    requestDeleteNote,
    cancelDelete,
    confirmDelete,
  };
}

export type UseNotesPageReturn = ReturnType<typeof useNotesPage>;
