"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  FileText,
  FolderOpen,
  Paperclip,
  Pin,
} from "lucide-react";
import { formatVnDateTime } from "@/lib/date";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";

interface CalendarDayNotesTabProps {
  notes: CalendarNoteItem[];
  noteFolders: CalendarNoteFolder[];
  selectedFolderId: string;
  onSelectFolder: (folderId: string) => void;
  isLoading: boolean;
  showPageLink?: boolean;
}

export default function CalendarDayNotesTab({
  notes,
  noteFolders,
  selectedFolderId,
  onSelectFolder,
  isLoading,
  showPageLink = true,
}: CalendarDayNotesTabProps) {
  const folderMap = new Map(noteFolders.map((f) => [f.id, f]));

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectFolder("all")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              selectedFolderId === "all"
                ? "bg-indigo-600 text-white"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>All ({notes.length})</span>
          </button>

          {noteFolders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => onSelectFolder(folder.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedFolderId === folder.id
                  ? "bg-indigo-600 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: folder.color || "#6366f1" }}
              />
              <span>{folder.name}</span>
            </button>
          ))}
        </div>

        {showPageLink && (
          <Link
            href="/notes"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition-colors"
          >
            <span>Open Notes</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-12 text-center">
          <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            No notes for this day.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {notes.map((note) => {
            const folder = note.folderId ? folderMap.get(note.folderId) : null;
            const timeLabel = formatVnDateTime(note.updatedAt || note.createdAt);

            return (
              <article
                key={note.id}
                className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-4 flex flex-col justify-between gap-3 hover:border-indigo-500/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 text-sky-500 shrink-0" />
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {note.title}
                      </h3>
                    </div>
                    {note.isPinned && (
                      <Pin className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                  </div>

                  {folder && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: folder.color || "#6366f1" }}
                      />
                      {folder.name}
                    </span>
                  )}

                  {note.content && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                  )}

                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {note.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-semibold"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px] text-zinc-400">
                  {note.attachments.length > 0 ? (
                    <span className="inline-flex items-center gap-1 font-medium text-zinc-500 dark:text-zinc-400">
                      <Paperclip className="h-3 w-3" />
                      {note.attachments.length}{" "}
                      {note.attachments.length === 1 ? "attachment" : "attachments"}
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
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
