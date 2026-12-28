"use client";

import {
  CheckSquare,
  FolderInput,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import NotesTagFilterDropdown from "@/components/notes/notes-tag-filter-dropdown";
import type { NotesDisplayMode } from "@/types/note";

interface NotesToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  placeholder?: string;
  showTagAndViewControls?: boolean;
  selectedTag: string;
  onTagChange: (tag: string) => void;
  availableTags: string[];
  displayMode: NotesDisplayMode;
  onDisplayModeChange: (mode: NotesDisplayMode) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  canBulkMove?: boolean;
  isSelectionMode?: boolean;
  onToggleSelectionMode?: () => void;
  onMoveAllInFolder?: () => void;
}

export default function NotesToolbar({
  searchQuery,
  onSearchChange,
  placeholder = "Search notes or tags...",
  showTagAndViewControls = true,
  selectedTag,
  onTagChange,
  availableTags,
  displayMode,
  onDisplayModeChange,
  hasActiveFilters,
  onClearFilters,
  canBulkMove = false,
  isSelectionMode = false,
  onToggleSelectionMode,
  onMoveAllInFolder,
}: NotesToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[200px] sm:max-w-sm">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="w-full h-9 pl-9 pr-8 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {showTagAndViewControls && availableTags.length > 0 && (
          <NotesTagFilterDropdown
            selectedTag={selectedTag}
            availableTags={availableTags}
            onChange={onTagChange}
          />
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-1 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {showTagAndViewControls && (
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
          {canBulkMove && onToggleSelectionMode && (
            <button
              type="button"
              onClick={onToggleSelectionMode}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isSelectionMode
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                  : "bg-zinc-50 dark:bg-zinc-950/70 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400"
              }`}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Select
            </button>
          )}
          {canBulkMove && onMoveAllInFolder && (
            <button
              type="button"
              onClick={onMoveAllInFolder}
              title="Move all notes in this folder to another folder"
              className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 text-zinc-700 dark:text-zinc-200 hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FolderInput className="h-3.5 w-3.5" />
              Move All
            </button>
          )}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70">
            <button
              type="button"
              onClick={() => onDisplayModeChange("grid")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                displayMode === "grid"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => onDisplayModeChange("list")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                displayMode === "list"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
