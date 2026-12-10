"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, FolderInput, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { NoteDeleteTarget } from "@/types/note";

interface NoteDeleteModalProps {
  target: NoteDeleteTarget | null;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
  onMoveFolderNotes?: (folderId: string, count: number) => void;
}

export default function NoteDeleteModal({
  target,
  isDeleting = false,
  onCancel,
  onConfirm,
  onMoveFolderNotes,
}: NoteDeleteModalProps) {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, isDeleting, onCancel]);

  const childCount = target?.childCount ?? 0;
  const isFolderBlocked = target?.kind === "folder" && childCount > 0;

  return (
    <AnimatePresence>
      {target && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={!isDeleting ? onCancel : undefined}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative z-10 w-full max-w-sm overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 flex flex-col gap-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  isFolderBlocked
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                    : "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  {isFolderBlocked
                    ? "Cannot Delete Folder"
                    : target.kind === "folder"
                      ? "Delete Folder Permanently?"
                      : "Delete Note?"}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  {isFolderBlocked ? (
                    <>
                      <strong className="text-zinc-800 dark:text-zinc-200">
                        &ldquo;{target.title}&rdquo;
                      </strong>{" "}
                      still contains {childCount}{" "}
                      {childCount === 1 ? "active note" : "active notes"}. Move
                      or delete all notes inside before permanently deleting
                      this folder.
                    </>
                  ) : target.kind === "folder" ? (
                    <>
                      Are you sure you want to permanently delete{" "}
                      <strong className="text-zinc-800 dark:text-zinc-200">
                        &ldquo;{target.title}&rdquo;
                      </strong>
                      ? This folder will be removed immediately and cannot be
                      restored.
                    </>
                  ) : (
                    <>
                      Are you sure you want to delete{" "}
                      <strong className="text-zinc-800 dark:text-zinc-200">
                        &ldquo;{target.title}&rdquo;
                      </strong>
                      ? This note will be moved to Trash and can be restored
                      anytime.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={onCancel}
                className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {isFolderBlocked ? "Close" : "Cancel"}
              </Button>
              {isFolderBlocked ? (
                onMoveFolderNotes && (
                  <Button
                    type="button"
                    onClick={() => onMoveFolderNotes(target.id, childCount)}
                    className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FolderInput className="h-3.5 w-3.5" />
                    <span>Move Notes</span>
                  </Button>
                )
              ) : (
                <Button
                  type="button"
                  disabled={isDeleting}
                  onClick={onConfirm}
                  className="h-9 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>
                        {target.kind === "folder"
                          ? "Delete Permanently"
                          : "Delete"}
                      </span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
