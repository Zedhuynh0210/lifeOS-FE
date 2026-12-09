"use client";

import { CheckSquare, FolderInput, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NotesBulkMoveBarProps {
  selectedCount: number;
  totalVisibleCount: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onMoveSelected: () => void;
  onCancel: () => void;
}

export default function NotesBulkMoveBar({
  selectedCount,
  totalVisibleCount,
  onSelectAll,
  onClearSelection,
  onMoveSelected,
  onCancel,
}: NotesBulkMoveBarProps) {
  const allSelected =
    totalVisibleCount > 0 && selectedCount >= totalVisibleCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/25">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
          <CheckSquare className="h-4 w-4" />
          {selectedCount} selected
        </span>
        <button
          type="button"
          onClick={allSelected ? onClearSelection : onSelectAll}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          {allSelected ? "Unselect all" : `Select all (${totalVisibleCount})`}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          disabled={selectedCount === 0}
          onClick={onMoveSelected}
          className="h-8 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <FolderInput className="h-3.5 w-3.5" />
          Move to Folder
        </Button>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Exit selection mode"
          className="h-8 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Cancel
        </button>
      </div>
    </div>
  );
}
