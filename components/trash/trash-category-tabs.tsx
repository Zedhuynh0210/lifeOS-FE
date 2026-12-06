"use client";

import {
  Bell,
  Layers,
  ListTodo,
  FileText,
  Flame,
  Wallet,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import type { TrashCategory } from "@/types/trash";

interface CategoryTabConfig {
  id: TrashCategory;
  label: string;
  icon: LucideIcon;
  accent: string;
}

const TRASH_CATEGORY_TABS: CategoryTabConfig[] = [
  { id: "all", label: "All", icon: Layers, accent: "text-zinc-500 dark:text-zinc-400" },
  { id: "task", label: "Tasks", icon: ListTodo, accent: "text-indigo-500" },
  { id: "notification", label: "Notifications", icon: Bell, accent: "text-violet-500" },
  { id: "note", label: "Notes", icon: FileText, accent: "text-sky-500" },
  { id: "habit", label: "Habits", icon: Flame, accent: "text-amber-500" },
  { id: "expense", label: "Expenses", icon: Wallet, accent: "text-emerald-500" },
];

interface TrashCategoryTabsProps {
  activeCategory: TrashCategory;
  onCategoryChange: (category: TrashCategory) => void;
  counts: Record<TrashCategory, number>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function TrashCategoryTabs({
  activeCategory,
  onCategoryChange,
  counts,
  searchQuery,
  onSearchChange,
}: TrashCategoryTabsProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
        {TRASH_CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onCategoryChange(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? "text-white" : tab.accent}`} />
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative w-full lg:w-64 shrink-0">
        <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search deleted items..."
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
    </div>
  );
}
