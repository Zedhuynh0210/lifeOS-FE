"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Folder, Inbox } from "lucide-react";
import type { CalendarNoteFolder } from "@/types/calendar";

interface NoteFolderSelectProps {
  value: string;
  folders: CalendarNoteFolder[];
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (folderId: string) => void;
}

export default function NoteFolderSelect({
  value,
  folders,
  disabled = false,
  readOnly = false,
  onChange,
}: NoteFolderSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedFolder = folders.find((f) => f.id === value) ?? null;

  useEffect(() => {
    if (!open || readOnly) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, readOnly]);

  const handleSelect = (nextId: string) => {
    onChange(nextId);
    setOpen(false);
  };

  if (readOnly) {
    return (
      <div className="space-y-1.5">
        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <Folder className="h-3.5 w-3.5" />
          Folder
        </label>
        <div
          aria-label="Selected folder"
          className="w-full h-[42px] rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 px-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-2 select-none"
        >
          {selectedFolder ? (
            <>
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: selectedFolder.color || "#6366f1" }}
              />
              <span className="truncate">{selectedFolder.name}</span>
            </>
          ) : (
            <>
              <Inbox className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="truncate text-zinc-500 dark:text-zinc-400">
                Unfiled (No Folder)
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <Folder className="h-3.5 w-3.5" />
        Folder
      </label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full h-[42px] rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border px-3 text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-60 ${
          open
            ? "border-indigo-500 ring-2 ring-indigo-500/30 text-zinc-900 dark:text-white"
            : "border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selectedFolder ? (
            <>
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: selectedFolder.color || "#6366f1" }}
              />
              <span className="truncate">{selectedFolder.name}</span>
            </>
          ) : (
            <>
              <Inbox className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="truncate text-zinc-500 dark:text-zinc-400">
                Unfiled (No Folder)
              </span>
            </>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-indigo-500" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xl shadow-black/15 dark:shadow-black/60 p-1.5 max-h-56 overflow-y-auto custom-scrollbar"
          >
            <button
              type="button"
              role="option"
              aria-selected={!value}
              onClick={() => handleSelect("")}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !value
                  ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Inbox className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">Unfiled (No Folder)</span>
              </span>
              {!value && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>

            {folders.length > 0 && (
              <div className="my-1 border-t border-zinc-100 dark:border-zinc-800/80" />
            )}

            {folders.map((folder) => {
              const isSelected = folder.id === value;
              const color = folder.color || "#6366f1";
              return (
                <button
                  key={folder.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(folder.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                      : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate">{folder.name}</span>
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
