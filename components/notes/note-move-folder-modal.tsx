"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  FolderInput,
  FolderOpen,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatVnDate } from "@/lib/date";
import type { CalendarNoteFolder } from "@/types/calendar";
import type { MoveNotesTarget } from "@/types/note";

interface NoteMoveFolderModalProps {
  target: MoveNotesTarget | null;
  folders: CalendarNoteFolder[];
  folderNoteCounts: Record<string, number>;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (targetFolderId: string | null) => Promise<void> | void;
}

function NoteMoveFolderModalInner({
  target,
  folders,
  folderNoteCounts,
  isSubmitting,
  onClose,
  onConfirm,
}: Omit<NoteMoveFolderModalProps, "target"> & { target: MoveNotesTarget }) {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        if (!isSubmitting) onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [isSubmitting, onClose]);

  const filteredFolders = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? folders.filter((f) => f.name.toLowerCase().includes(q))
      : folders;
    return [...list].sort((a, b) => {
      const aCurrent = a.id === target.sourceFolderId ? 1 : 0;
      const bCurrent = b.id === target.sourceFolderId ? 1 : 0;
      return aCurrent - bCurrent;
    });
  }, [folders, query, target.sourceFolderId]);

  const hasAvailableDestinations = folders.some(
    (f) => f.id !== target.sourceFolderId
  );

  const handleSubmit = async () => {
    if (!selectedFolderId || isSubmitting) return;
    await onConfirm(selectedFolderId);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Move notes to folder"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={!isSubmitting ? onClose : undefined}
        className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md max-h-[85vh] flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-zinc-100 dark:border-zinc-800/80 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/12 border border-indigo-500/25 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <FolderInput className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">
                {target.title}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {target.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close move modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search when there are multiple folders */}
        {folders.length > 5 && (
          <div className="px-5 pt-3.5 shrink-0">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search destination folder..."
                className="w-full h-9 pl-8.5 pr-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Folder List */}
        <div className="p-5 overflow-y-auto custom-scrollbar flex-1 space-y-2">
          {!hasAvailableDestinations ? (
            <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 py-8 px-4 text-center">
              <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                No other folders available
              </p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1">
                Create another folder first to move notes there.
              </p>
            </div>
          ) : filteredFolders.length === 0 ? (
            <p className="text-xs text-center text-zinc-400 py-6">
              No folders match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredFolders.map((folder) => {
              const color = folder.color || "#6366f1";
              const count = folderNoteCounts[folder.id] ?? 0;
              const isCurrent = folder.id === target.sourceFolderId;
              const isSelected = selectedFolderId === folder.id;
              const dateLabel = formatVnDate(folder.createdAt);

              return (
                <button
                  key={folder.id}
                  type="button"
                  disabled={isCurrent || isSubmitting}
                  onClick={() => setSelectedFolderId(folder.id)}
                  onDoubleClick={() => {
                    if (!isCurrent && !isSubmitting) {
                      onConfirm(folder.id);
                    }
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                    isCurrent
                      ? "border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-950/40 opacity-55 cursor-not-allowed"
                      : isSelected
                        ? "border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20 cursor-pointer"
                        : "border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 hover:border-indigo-500/45 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="h-9 w-9 rounded-lg border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${color}18`,
                        borderColor: `${color}35`,
                        color,
                      }}
                    >
                      <FolderOpen className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {folder.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {count} {count === 1 ? "note" : "notes"}
                        {dateLabel ? ` · ${dateLabel}` : ""}
                      </p>
                    </div>
                  </div>

                  {isCurrent ? (
                    <span className="px-2 py-0.5 rounded-md bg-zinc-200/80 dark:bg-zinc-800 text-[10px] font-bold text-zinc-500 dark:text-zinc-400 shrink-0">
                      Current
                    </span>
                  ) : isSelected ? (
                    <span className="h-5 w-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 shrink-0">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!selectedFolderId || isSubmitting}
            onClick={handleSubmit}
            className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Moving...</span>
              </>
            ) : (
              <>
                <FolderInput className="h-3.5 w-3.5" />
                <span>Move Here</span>
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export default function NoteMoveFolderModal({
  target,
  ...rest
}: NoteMoveFolderModalProps) {
  return (
    <AnimatePresence>
      {target && (
        <NoteMoveFolderModalInner
          key={`${target.mode}-${target.sourceFolderId ?? "none"}-${target.noteIds?.join(",") ?? "all"}`}
          target={target}
          {...rest}
        />
      )}
    </AnimatePresence>
  );
}
