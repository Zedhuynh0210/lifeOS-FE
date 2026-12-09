"use client";

import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import NoteCard from "@/components/notes/note-card";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type { NotesDisplayMode } from "@/types/note";

interface NotesCollectionPanelProps {
  scopeTitle: string;
  notes: CalendarNoteItem[];
  folders: CalendarNoteFolder[];
  displayMode: NotesDisplayMode;
  isLoading: boolean;
  hasActiveFilters: boolean;
  isSelectionMode: boolean;
  selectedNoteIds: string[];
  onToggleSelectNote: (noteId: string) => void;
  onCreateNote: () => void;
  onViewNote: (note: CalendarNoteItem) => void;
  onEditNote: (note: CalendarNoteItem) => void;
  onMoveNote: (note: CalendarNoteItem) => void;
  onTogglePin: (note: CalendarNoteItem) => void;
  onDeleteNote: (note: CalendarNoteItem) => void;
}

export default function NotesCollectionPanel({
  scopeTitle,
  notes,
  folders,
  displayMode,
  isLoading,
  hasActiveFilters,
  isSelectionMode,
  selectedNoteIds,
  onToggleSelectNote,
  onCreateNote,
  onViewNote,
  onEditNote,
  onMoveNote,
  onTogglePin,
  onDeleteNote,
}: NotesCollectionPanelProps) {
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const selectedSet = new Set(selectedNoteIds);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-44 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
          />
        ))}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-14 px-6 flex flex-col items-center justify-center text-center gap-3">
        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <FileText className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            {hasActiveFilters
              ? "No matching notes found"
              : `No notes in ${scopeTitle}`}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {hasActiveFilters
              ? "Try adjusting your search or tag filter."
              : "Create a new note to capture ideas, checklists, or references."}
          </p>
        </div>
        {!hasActiveFilters && (
          <Button
            type="button"
            onClick={onCreateNote}
            className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Note
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={
        displayMode === "grid"
          ? "grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3"
          : "flex flex-col gap-2.5"
      }
    >
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          folder={note.folderId ? (folderMap.get(note.folderId) ?? null) : null}
          displayMode={displayMode}
          isSelectionMode={isSelectionMode}
          isSelected={selectedSet.has(note.id)}
          onToggleSelect={onToggleSelectNote}
          onView={onViewNote}
          onEdit={onEditNote}
          onMove={onMoveNote}
          onTogglePin={onTogglePin}
          onDelete={onDeleteNote}
        />
      ))}
    </div>
  );
}
