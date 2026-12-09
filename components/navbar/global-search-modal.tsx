"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  ListTodo,
  FileText,
  Flame,
  Wallet,
  LayoutDashboard,
  User,
  Settings,
  ArrowRight,
  CornerDownLeft,
} from "lucide-react";
import {
  SEARCH_CATEGORY_TABS,
  useGlobalSearch,
  type SearchResultItem,
} from "@/hooks/navbar/use-global-search";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

function renderCategoryIcon(item: SearchResultItem) {
  switch (item.category) {
    case "task":
      return <ListTodo className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />;
    case "note":
      return <FileText className="h-4 w-4 text-sky-600 dark:text-sky-400" />;
    case "habit":
      return <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    case "expense":
      return <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    default:
      if (item.href === "/profile") return <User className="h-4 w-4 text-zinc-500" />;
      if (item.href.includes("settings")) return <Settings className="h-4 w-4 text-zinc-500" />;
      return <LayoutDashboard className="h-4 w-4 text-violet-600 dark:text-violet-400" />;
  }
}

export default function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const {
    inputRef,
    query,
    setQuery,
    category,
    setCategory,
    activeIndex,
    setActiveIndex,
    filteredItems,
    handleClose,
    handleSelect,
  } = useGlobalSearch(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center pt-[10vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global Search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleClose}
            className="fixed inset-0 bg-zinc-950/45 dark:bg-black/70 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl shadow-black/20 dark:shadow-black/60"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800/80">
              <Search className="h-4.5 w-4.5 text-zinc-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search tasks, notes, habits, expenses..."
                className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                  }}
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="px-1.5 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-[10px] font-mono font-semibold text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800/70 bg-zinc-50/60 dark:bg-zinc-950/40 overflow-x-auto">
              {SEARCH_CATEGORY_TABS.map((tab) => {
                const isSelected = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCategory(tab.id);
                      setActiveIndex(0);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2">
              {filteredItems.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    No matching results
                  </p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                    Try another keyword or switch category filters.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {filteredItems.map((item, idx) => {
                    const isFocused = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelect(item)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                            isFocused
                              ? "bg-indigo-50 dark:bg-indigo-500/15 text-zinc-900 dark:text-white"
                              : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
                          }`}
                        >
                          <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 shrink-0">
                            {renderCategoryIcon(item)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{item.title}</p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {item.subtitle}
                            </p>
                          </div>
                          {item.badge && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                              {item.badge}
                            </span>
                          )}
                          <ArrowRight
                            className={`h-3.5 w-3.5 shrink-0 transition-all ${
                              isFocused
                                ? "text-indigo-600 dark:text-indigo-400 translate-x-0.5 opacity-100"
                                : "opacity-0"
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 text-[11px] text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]">
                    <CornerDownLeft className="h-2.5 w-2.5 inline" />
                  </kbd>
                  Open
                </span>
              </div>
              <span className="font-medium">{filteredItems.length} results</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
