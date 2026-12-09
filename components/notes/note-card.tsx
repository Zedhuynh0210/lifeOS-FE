"use client";

import { motion } from "framer-motion";
import {
  Archive,
  ArchiveRestore,
  Clock,
  Paperclip,
  Pin,
  Trash2,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type { NotesDisplayMode } from "@/types/note";

interface NoteCardProps {
  note: CalendarNoteItem;
  folder: CalendarNoteFolder | null;
  displayMode: NotesDisplayMode;
  onOpen: (note: CalendarNoteItem) => void;
  onTogglePin: (note: CalendarNoteItem) => void;
  onToggleArchive: (note: CalendarNoteItem) => void;
  onDelete: (note: CalendarNoteItem) => void;
}

export default function NoteCard({
  note,
  folder,
  displayMode,
  onOpen,
  onTogglePin,
  onToggleArchive,
  onDelete,
}: NoteCardProps) {
  const accentColor = folder?.color || "#6366f1";
  const timeLabel = formatVnDateTime(note.updatedAt || note.createdAt);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(note)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(note);
        }
      }}
      className={`group relative overflow-hidden rounded-2xl border bg-white dark:bg-zinc-900/75 hover:border-indigo-500/45 hover:shadow-md transition-all cursor-pointer text-left ${
        note.isPinned
          ? "border-amber-300/80 dark:border-amber-500/35"
          : "border-zinc-200/80 dark:border-zinc-800/80"
      } ${
        displayMode === "list"
          ? "p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          : "p-4 flex flex-col justify-between gap-3 min-h-[188px]"
      }`}
    >
      {/* Subtle Left / Top Accent */}
      <div
        className={
          displayMode === "list"
            ? "absolute left-0 top-0 bottom-0 w-1"
            : "absolute top-0 left-0 right-0 h-0.5"
        }
        style={{ backgroundColor: accentColor }}
      />

      <div className="flex flex-col gap-2 min-w-0 flex-1">
        {/* Title & Actions Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {note.title}
            </h3>
            {folder && (
              <span className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                {folder.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(note);
              }}
              aria-label={note.isPinned ? "Unpin note" : "Pin note"}
              title={note.isPinned ? "Unpin" : "Pin"}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                note.isPinned
                  ? "text-amber-500 bg-amber-500/10"
                  : "text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 opacity-70 sm:opacity-0 sm:group-hover:opacity-100"
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleArchive(note);
              }}
              aria-label={note.isArchived ? "Unarchive note" : "Archive note"}
              title={note.isArchived ? "Restore from archive" : "Archive"}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              {note.isArchived ? (
                <ArchiveRestore className="h-3.5 w-3.5" />
              ) : (
                <Archive className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(note);
              }}
              aria-label="Delete note"
              title="Delete note"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Content Snippet */}
        {note.content && (
          <p
            className={`text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap ${
              displayMode === "list" ? "line-clamp-2" : "line-clamp-4"
            }`}
          >
            {note.content}
          </p>
        )}

        {/* Tags */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-semibold"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Meta */}
      <div
        className={`flex items-center justify-between gap-3 text-[11px] text-zinc-400 shrink-0 ${
          displayMode === "list"
            ? "sm:flex-col sm:items-end"
            : "pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80"
        }`}
      >
        {note.attachments.length > 0 ? (
          <span className="inline-flex items-center gap-1 font-medium text-zinc-500 dark:text-zinc-400">
            <Paperclip className="h-3 w-3" />
            {note.attachments.length}{" "}
            {note.attachments.length === 1 ? "file" : "files"}
          </span>
        ) : (
          <span />
        )}

        {timeLabel && (
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {timeLabel}
          </span>
        )}
      </div>
    </motion.article>
  );
}
