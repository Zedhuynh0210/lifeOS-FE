import { toVnDateInputValue } from "@/lib/date";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type { NoteWorkspaceScope } from "@/types/note";

export function mergeNotes(
  serverNotes: CalendarNoteItem[],
  updatedNotes: Record<string, Partial<CalendarNoteItem>>,
  deletedNoteIds: string[],
  activeFolderIds: Set<string>
): CalendarNoteItem[] {
  const mergedMap = new Map<string, CalendarNoteItem>();

  const applyPatch = (note: CalendarNoteItem): CalendarNoteItem => {
    const patched = { ...note, ...(updatedNotes[note.id] ?? {}) };
    if (
      activeFolderIds.size > 0 &&
      patched.folderId &&
      !activeFolderIds.has(patched.folderId)
    ) {
      return { ...patched, folderId: null };
    }
    return patched;
  };

  serverNotes.forEach((n) => {
    if (deletedNoteIds.includes(n.id)) return;
    mergedMap.set(n.id, applyPatch(n));
  });

  return Array.from(mergedMap.values()).sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return Number(b.isPinned) - Number(a.isPinned);
    }
    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return timeB - timeA;
  });
}

export function selectScopedNotes(
  scope: NoteWorkspaceScope,
  activeNotes: CalendarNoteItem[],
  allNotes: CalendarNoteItem[]
): CalendarNoteItem[] {
  switch (scope.type) {
    case "folder":
      return activeNotes.filter((n) => n.folderId === scope.folderId);
    case "pinned":
      return activeNotes.filter((n) => n.isPinned);
    case "unfiled":
      return activeNotes.filter((n) => !n.folderId);
    case "archived":
      return allNotes.filter((n) => n.isArchived);
    default:
      return activeNotes;
  }
}

export function filterScopedNotes(
  scopedNotes: CalendarNoteItem[],
  searchQuery: string,
  selectedTag: string
): CalendarNoteItem[] {
  const q = searchQuery.trim().toLowerCase();
  return scopedNotes.filter((n) => {
    if (selectedTag !== "all" && !n.tags.includes(selectedTag)) return false;
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export function computeFolderSummaries(activeNotes: CalendarNoteItem[]) {
  const folderNoteCounts: Record<string, number> = {};
  const folderPreviewNotes: Record<string, CalendarNoteItem[]> = {};

  activeNotes.forEach((n) => {
    if (!n.folderId) return;
    folderNoteCounts[n.folderId] = (folderNoteCounts[n.folderId] ?? 0) + 1;
    if (!folderPreviewNotes[n.folderId]) folderPreviewNotes[n.folderId] = [];
    if (folderPreviewNotes[n.folderId].length < 3) {
      folderPreviewNotes[n.folderId].push(n);
    }
  });

  return { folderNoteCounts, folderPreviewNotes };
}

export function filterFoldersForDate(
  allActiveFolders: CalendarNoteFolder[],
  selectedDate: string
): CalendarNoteFolder[] {
  return allActiveFolders.filter(
    (folder) => toVnDateInputValue(folder.createdAt) === selectedDate
  );
}
