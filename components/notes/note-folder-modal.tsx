"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, FolderOpen, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/axios";
import type { CalendarNoteFolder } from "@/types/calendar";
import {
  FOLDER_COLOR_PALETTE,
  type NoteFolderFormPayload,
} from "@/types/note";

interface NoteFolderModalProps {
  open: boolean;
  folder: CalendarNoteFolder | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSave: (
    payload: NoteFolderFormPayload,
    existingId?: string
  ) => Promise<void> | void;
}

function NoteFolderModalInner({
  folder,
  isSubmitting = false,
  onClose,
  onSave,
}: Omit<NoteFolderModalProps, "open">) {
  const [name, setName] = useState(() => folder?.name ?? "");
  const [color, setColor] = useState(
    () => folder?.color || FOLDER_COLOR_PALETTE[0].hex
  );
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSubmitting, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a folder name.");
      return;
    }
    setError("");
    try {
      await onSave({ name: trimmed, color }, folder?.id);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save folder."));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={folder ? "Edit folder" : "Create folder"}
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
        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: color }}
        />

        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            {folder ? "Edit Note Folder" : "Create Note Folder"}
          </h2>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          {/* Live Folder Preview */}
          <div className="flex items-center gap-3 p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${color}18`,
                borderColor: `${color}35`,
                color,
              }}
            >
              <FolderOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                {name.trim() || "Untitled Folder"}
              </p>
              <p className="text-[11px] text-zinc-400">Folder preview</p>
            </div>
          </div>

          {error && (
            <p className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold">
              {error}
            </p>
          )}

          {/* Folder Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Folder Name
            </label>
            <input
              type="text"
              autoFocus
              disabled={isSubmitting}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Work Projects, Study Notes, Ideas"
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:opacity-60"
            />
          </div>

          {/* Color Palette */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Folder Color
            </label>
            <div className="grid grid-cols-5 gap-2">
              {FOLDER_COLOR_PALETTE.map((swatch) => {
                const selected = color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setColor(swatch.hex)}
                    title={swatch.name}
                    aria-label={`Choose ${swatch.name}`}
                    className={`h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer disabled:opacity-60 ${
                      selected
                        ? "ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-zinc-900 scale-105"
                        : "hover:scale-105 opacity-90 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {selected && <Check className="h-4 w-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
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
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{folder ? "Saving..." : "Creating..."}</span>
                </>
              ) : folder ? (
                "Save Folder"
              ) : (
                "Create Folder"
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function NoteFolderModal({
  open,
  folder,
  isSubmitting = false,
  onClose,
  onSave,
}: NoteFolderModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <NoteFolderModalInner
          key={folder ? `edit-folder-${folder.id}` : "new-folder"}
          folder={folder}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </AnimatePresence>
  );
}
