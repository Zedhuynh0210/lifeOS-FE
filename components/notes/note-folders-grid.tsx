"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  FileText,
  FolderOpen,
  FolderPlus,
  Pencil,
  Pin,
  Trash2,
} from "lucide-react";
import type {
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";

interface NoteFoldersGridProps {
  folders: CalendarNoteFolder[];
  folderNoteCounts: Record<string, number>;
  folderPreviewNotes: Record<string, CalendarNoteItem[]>;
  isLoading: boolean;
  onOpenFolder: (folderId: string) => void;
  onCreateFolder: () => void;
  onEditFolder: (folder: CalendarNoteFolder) => void;
  onDeleteFolder: (folder: CalendarNoteFolder) => void;
}

export default function NoteFoldersGrid({
  folders,
  folderNoteCounts,
  folderPreviewNotes,
  isLoading,
  onOpenFolder,
  onCreateFolder,
  onEditFolder,
  onDeleteFolder,
}: NoteFoldersGridProps) {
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

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {folders.map((folder) => {
        const color = folder.color || "#6366f1";
        const count = folderNoteCounts[folder.id] ?? 0;
        const previews = folderPreviewNotes[folder.id] ?? [];

        return (
          <motion.div
            key={folder.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            role="button"
            tabIndex={0}
            onClick={() => onOpenFolder(folder.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenFolder(folder.id);
              }
            }}
            className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-5 flex flex-col justify-between gap-4 hover:border-indigo-500/40 hover:shadow-md transition-all cursor-pointer text-left min-h-[184px]"
          >
            {/* Color Accent Strip */}
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{ backgroundColor: color }}
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `${color}18`,
                    borderColor: `${color}33`,
                    color,
                  }}
                >
                  <FolderOpen className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {folder.name}
                  </h3>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {count} {count === 1 ? "note" : "notes"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditFolder(folder);
                  }}
                  aria-label={`Edit folder ${folder.name}`}
                  title="Edit folder"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFolder(folder);
                  }}
                  aria-label={`Delete folder ${folder.name}`}
                  title="Delete folder"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Preview Notes inside Folder */}
            <div className="flex flex-col gap-1.5 flex-1 justify-center">
              {previews.length === 0 ? (
                <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">
                  Empty folder — click to add notes
                </p>
              ) : (
                previews.map((note) => (
                  <div
                    key={note.id}
                    className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300"
                  >
                    {note.isPinned ? (
                      <Pin className="h-3 w-3 text-amber-500 shrink-0" />
                    ) : (
                      <FileText className="h-3 w-3 text-zinc-400 shrink-0" />
                    )}
                    <span className="truncate">{note.title}</span>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              <span>Open folder</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-indigo-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </motion.div>
        );
      })}

      {/* Add New Folder Card */}
      <button
        type="button"
        onClick={onCreateFolder}
        className="min-h-[184px] rounded-2xl border-2 border-dashed border-zinc-300/90 dark:border-zinc-800 hover:border-indigo-500/60 dark:hover:border-indigo-500/50 bg-zinc-50/50 dark:bg-zinc-900/30 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/[0.06] p-5 flex flex-col items-center justify-center gap-2.5 text-center transition-all cursor-pointer group"
      >
        <div className="h-11 w-11 rounded-xl bg-zinc-100 dark:bg-zinc-800 group-hover:bg-indigo-600 text-zinc-500 dark:text-zinc-400 group-hover:text-white flex items-center justify-center transition-colors">
          <FolderPlus className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            New Folder
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            Group related notes together
          </p>
        </div>
      </button>
    </div>
  );
}
