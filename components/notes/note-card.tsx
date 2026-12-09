"use client";

import { motion } from "framer-motion";
import {
  Check,
  Clock,
  FileText,
  FolderInput,
  Paperclip,
  Pencil,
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
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (noteId: string) => void;
  onView: (note: CalendarNoteItem) => void;
  onEdit: (note: CalendarNoteItem) => void;
  onMove: (note: CalendarNoteItem) => void;
  onTogglePin: (note: CalendarNoteItem) => void;
  onDelete: (note: CalendarNoteItem) => void;
}

export default function NoteCard({
  note,
  folder,
  displayMode,
  isSelectionMode = false,
  isSelected = false,
  onToggleSelect,
  onView,
  onEdit,
  onMove,
  onTogglePin,
  onDelete,
}: NoteCardProps) {
  const accentColor = folder?.color || "#6366f1";
  const timeLabel = formatVnDateTime(note.updatedAt || note.createdAt);

  const handleCardActivate = () => {
    if (isSelectionMode && onToggleSelect) {
      onToggleSelect(note.id);
      return;
    }
    onView(note);
  };

  const renderActionButtons = (compact = false) => {
    const btnPad = compact ? "p-1 rounded-full" : "p-1.5 rounded-lg";
    const iconSize = compact ? "h-3 w-3" : "h-3.5 w-3.5";

    return (
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(note);
          }}
          aria-label={`Edit note ${note.title}`}
          title="Edit note"
          className={`${btnPad} text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/12 transition-colors cursor-pointer`}
        >
          <Pencil className={iconSize} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMove(note);
          }}
          aria-label={`Move note ${note.title} to another folder`}
          title="Move to folder"
          className={`${btnPad} text-zinc-500 dark:text-zinc-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-500/12 transition-colors cursor-pointer`}
        >
          <FolderInput className={iconSize} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(note);
          }}
          aria-label={note.isPinned ? "Unpin note" : "Pin note"}
          title={note.isPinned ? "Unpin" : "Pin"}
          className={`${btnPad} transition-colors cursor-pointer ${
            note.isPinned
              ? "text-amber-500 bg-amber-500/12"
              : "text-zinc-500 dark:text-zinc-400 hover:text-amber-500 hover:bg-amber-500/10"
          }`}
        >
          <Pin className={iconSize} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(note);
          }}
          aria-label="Delete note"
          title="Delete note"
          className={`${btnPad} text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/12 transition-colors cursor-pointer`}
        >
          <Trash2 className={iconSize} />
        </button>
      </div>
    );
  };

  if (displayMode === "list") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        role="button"
        tabIndex={0}
        onClick={handleCardActivate}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCardActivate();
          }
        }}
        className={`group relative rounded-2xl border bg-white/80 dark:bg-zinc-900/60 hover:border-indigo-500/45 hover:shadow-xs px-4 py-3 flex items-center justify-between gap-3 transition-all cursor-pointer ${
          isSelected
            ? "border-indigo-500 bg-indigo-500/[0.06] ring-2 ring-indigo-500/20"
            : note.isPinned
              ? "border-amber-300/80 dark:border-amber-500/35"
              : "border-zinc-200/80 dark:border-zinc-800/80"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {isSelectionMode && (
            <span
              className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                isSelected
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              }`}
            >
              {isSelected && <Check className="h-3.5 w-3.5" />}
            </span>
          )}
          <div
            className="h-9 w-9 rounded-xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: `${accentColor}14`,
              borderColor: `${accentColor}30`,
              color: accentColor,
            }}
          >
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {note.title}
            </h3>
            <div className="flex items-center gap-2.5 text-[11px] text-zinc-400 mt-0.5 flex-wrap">
              {note.attachments.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Paperclip className="h-3 w-3" />
                  {note.attachments.length}
                </span>
              )}
              {timeLabel && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {timeLabel}
                </span>
              )}
            </div>
          </div>
        </div>
        {!isSelectionMode && renderActionButtons(false)}
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      role="button"
      tabIndex={0}
      onClick={handleCardActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardActivate();
        }
      }}
      className={`group relative rounded-2xl px-2.5 pt-8 pb-3 flex flex-col items-center text-center gap-2.5 transition-colors cursor-pointer select-none ${
        isSelected
          ? "bg-indigo-500/12 ring-2 ring-indigo-500/40"
          : "hover:bg-zinc-200/45 dark:hover:bg-zinc-800/35"
      }`}
    >
      {isSelectionMode ? (
        <span
          className={`absolute top-2 right-2 z-10 h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${
            isSelected
              ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
              : "border-zinc-300 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95"
          }`}
        >
          {isSelected && <Check className="h-3.5 w-3.5" />}
        </span>
      ) : (
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-10 rounded-full bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-700/80 shadow-md shadow-black/10 dark:shadow-black/40 backdrop-blur-md px-1 py-0.5 opacity-95 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-150">
          {renderActionButtons(true)}
        </div>
      )}

      {/* Pure Document File Illustration */}
      <div className="relative transition-transform duration-200 group-hover:-translate-y-0.5">
        <div
          className="relative w-[68px] h-[84px] rounded-xl border bg-white dark:bg-zinc-900 shadow-sm shadow-black/5 dark:shadow-black/40 flex flex-col items-center justify-center overflow-hidden"
          style={{ borderColor: `${accentColor}48` }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-1.5"
            style={{ backgroundColor: accentColor }}
          />
          <div
            className="absolute top-0 right-0 w-4 h-4 rounded-bl-lg border-l border-b"
            style={{
              backgroundColor: `${accentColor}22`,
              borderColor: `${accentColor}35`,
            }}
          />
          <FileText className="h-7 w-7 mt-1" style={{ color: accentColor }} />
          <div className="mt-1.5 flex flex-col gap-1 w-8">
            <span className="h-0.5 w-full rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="h-0.5 w-2/3 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>

        {note.isPinned && (
          <span
            title="Pinned"
            className="absolute -top-1.5 -left-1.5 h-5 w-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs ring-2 ring-zinc-50 dark:ring-zinc-950"
          >
            <Pin className="h-2.5 w-2.5" />
          </span>
        )}

        {note.attachments.length > 0 && (
          <span
            title={`${note.attachments.length} attachment(s)`}
            className="absolute -bottom-1.5 -right-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[10px] font-bold text-zinc-600 dark:text-zinc-300 shadow-xs"
          >
            <Paperclip className="h-2.5 w-2.5 text-indigo-500" />
            {note.attachments.length}
          </span>
        )}
      </div>

      {/* Note Title Directly Below File */}
      <div className="w-full min-w-0 px-0.5">
        <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 line-clamp-2 break-words leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {note.title}
        </h3>
        {note.tags.length > 0 && (
          <p className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
            {note.tags.slice(0, 2).map((t) => `#${t}`).join(" ")}
          </p>
        )}
      </div>
    </motion.article>
  );
}
