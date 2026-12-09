"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Hash, Tag } from "lucide-react";

interface NotesTagFilterDropdownProps {
  selectedTag: string;
  availableTags: string[];
  onChange: (tag: string) => void;
}

export default function NotesTagFilterDropdown({
  selectedTag,
  availableTags,
  onChange,
}: NotesTagFilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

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
  }, [open]);

  const isFiltered = selectedTag !== "all";

  const handleSelect = (tag: string) => {
    onChange(tag);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Filter by tag"
        className={`h-9 min-w-[132px] max-w-[200px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-between gap-2 transition-all cursor-pointer ${
          open
            ? "border-indigo-500 ring-2 ring-indigo-500/25 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white"
            : isFiltered
              ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:border-indigo-500/60"
              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 text-zinc-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <Tag
            className={`h-3.5 w-3.5 shrink-0 ${
              isFiltered ? "text-indigo-500" : "text-zinc-400"
            }`}
          />
          <span className="truncate">
            {isFiltered ? `#${selectedTag}` : "All Tags"}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open
              ? "rotate-180 text-indigo-500"
              : isFiltered
                ? "text-indigo-500"
                : "text-zinc-400"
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
            className="absolute left-0 top-[calc(100%+6px)] z-30 min-w-[176px] max-w-[240px] rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xl shadow-black/15 dark:shadow-black/60 p-1.5 max-h-60 overflow-y-auto custom-scrollbar"
          >
            <button
              type="button"
              role="option"
              aria-selected={!isFiltered}
              onClick={() => handleSelect("all")}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !isFiltered
                  ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Tag className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">All Tags</span>
              </span>
              {!isFiltered && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>

            <div className="my-1 border-t border-zinc-100 dark:border-zinc-800/80" />

            {availableTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(tag)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                      : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Hash className="h-3.5 w-3.5 text-indigo-500/80 shrink-0" />
                    <span className="truncate">{tag}</span>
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
