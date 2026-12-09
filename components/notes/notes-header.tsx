"use client";

import {
  ArrowLeft,
  FolderOpen,
  FolderPlus,
  Plus,
  RefreshCw,
} from "lucide-react";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import { Button } from "@/components/ui/button";
import type { CalendarNoteFolder } from "@/types/calendar";

interface NotesHeaderProps {
  isFoldersOverview: boolean;
  activeFolder: CalendarNoteFolder | null;
  scopeTitle: string;
  notesCount: number;
  isFetching: boolean;
  onBack: () => void;
  onRefresh: () => void;
  onCreateFolder: () => void;
  onCreateNote: () => void;
}

export default function NotesHeader({
  isFoldersOverview,
  activeFolder,
  scopeTitle,
  notesCount,
  isFetching,
  onBack,
  onRefresh,
  onCreateFolder,
  onCreateNote,
}: NotesHeaderProps) {
  const folderColor = activeFolder?.color || "#6366f1";

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex items-start gap-3">
        {!isFoldersOverview && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to folders"
            className="h-10 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        )}

        <div
          className={`p-2.5 rounded-xl border shrink-0 ${
            isFoldersOverview || !activeFolder
              ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
              : ""
          }`}
          style={
            !isFoldersOverview && activeFolder
              ? {
                  backgroundColor: `${folderColor}18`,
                  borderColor: `${folderColor}35`,
                  color: folderColor,
                }
              : undefined
          }
        >
          <FolderOpen className="h-5 w-5" />
        </div>

        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              {isFoldersOverview ? "Note Folders" : scopeTitle}
            </h1>
            {!isFoldersOverview && (
              <span className="px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-300">
                {notesCount}
              </span>
            )}
            <ActiveDateBadge />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {isFoldersOverview
              ? "Organize notes into color-coded folders — open any folder to view and manage its notes."
              : "View, create, and organize notes inside this folder."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          aria-label="Refresh notes"
          title="Refresh"
          className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </button>
        {isFoldersOverview ? (
          <Button
            type="button"
            onClick={onCreateFolder}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4" />
            <span>New Folder</span>
          </Button>
        ) : (
          <Button
            type="button"
            onClick={onCreateNote}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Note</span>
          </Button>
        )}
      </div>
    </div>
  );
}
