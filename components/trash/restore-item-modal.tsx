"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TrashItem } from "@/types/trash";

interface RestoreItemModalProps {
  item: TrashItem | null;
  isRestoring: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function RestoreItemModal({
  item,
  isRestoring,
  onCancel,
  onConfirm,
}: RestoreItemModalProps) {
  useEffect(() => {
    if (!item) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isRestoring) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, isRestoring, onCancel]);

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-item-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={!isRestoring ? onCancel : undefined}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          {/* Confirmation Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onConfirm();
              }}
              className="p-6 flex flex-col gap-5"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <RotateCcw className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="restore-item-modal-title"
                      className="text-base font-bold text-zinc-900 dark:text-white"
                    >
                      Restore{" "}
                      {item.type === "task"
                        ? "Task"
                        : item.type === "notification"
                          ? "Notification"
                          : item.type === "note"
                            ? "Note"
                            : item.type === "habit"
                              ? "Habit"
                              : item.type === "expense"
                                ? "Transaction"
                                : "Item"}
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      {item.type === "task"
                        ? "Are you sure you want to restore this task? It will be moved back to To Do on your board."
                        : item.type === "notification"
                          ? "Are you sure you want to restore this notification? It will be moved back to your active notifications."
                          : item.type === "note"
                            ? "Are you sure you want to restore this note? It will be moved back to your Notes workspace."
                            : item.type === "habit"
                              ? "Are you sure you want to restore this habit? It will become active again in your Habits workspace."
                              : item.type === "expense"
                                ? "Are you sure you want to restore this transaction? It will be moved back to your Expenses workspace."
                                : "Are you sure you want to restore this item from Trash?"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isRestoring}
                  onClick={onCancel}
                  aria-label="Close confirmation dialog"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Target Item Preview */}
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800/80 px-3.5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Item to restore
                </p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-words">
                  {item.title}
                </p>
                {item.description && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isRestoring}
                  onClick={onCancel}
                  className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isRestoring}
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 cursor-pointer inline-flex items-center gap-1.5"
                >
                  {isRestoring ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Restoring...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restore</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
