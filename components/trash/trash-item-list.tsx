"use client";

import { motion } from "framer-motion";
import {
  Bell,
  Trash2,
  RotateCcw,
  ListTodo,
  FileText,
  Flame,
  Wallet,
  Clock,
  AlertTriangle,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRIORITY_CONFIG } from "@/components/tasks/kanban-data";
import { formatVnDateTime } from "@/lib/date";
import type { TrashCategory, TrashItem, TrashItemType } from "@/types/trash";

const ITEM_TYPE_META: Record<
  TrashItemType,
  { label: string; icon: LucideIcon; badge: string }
> = {
  task: {
    label: "Task",
    icon: ListTodo,
    badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
  },
  notification: {
    label: "Notification",
    icon: Bell,
    badge: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
  },
  note: {
    label: "Note",
    icon: FileText,
    badge: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  },
  habit: {
    label: "Habit",
    icon: Flame,
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  expense: {
    label: "Expense",
    icon: Wallet,
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
};

function formatDeletedAt(dateStr?: string | null): string | null {
  return formatVnDateTime(dateStr);
}

interface TrashItemListProps {
  items: TrashItem[];
  activeCategory: TrashCategory;
  searchQuery: string;
  isInitialLoading: boolean;
  isError: boolean;
  errorMessage: string;
  restoringId: string | null;
  purgingId: string | null;
  onRetry: () => void;
  onRestore: (item: TrashItem) => void;
  onPurge: (item: TrashItem) => void;
}

export default function TrashItemList({
  items,
  activeCategory,
  searchQuery,
  isInitialLoading,
  isError,
  errorMessage,
  restoringId,
  purgingId,
  onRetry,
  onRestore,
  onPurge,
}: TrashItemListProps) {
  if (isError) {
    return (
      <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-red-600 dark:text-red-400">
              Could not load trash items
            </p>
            <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-0.5">
              {errorMessage}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="h-9 px-4 rounded-xl border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold cursor-pointer shrink-0"
        >
          Try Again
        </Button>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="flex flex-col gap-3 animate-pulse">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between gap-4"
          >
            <div className="space-y-2 flex-1">
              <div className="flex gap-2">
                <div className="h-5 w-16 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-5 w-20 rounded-md bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <div className="h-4 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
            <div className="h-9 w-24 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    const isUpcomingModule = activeCategory === "expense";

    return (
      <div className="rounded-2xl border border-dashed border-zinc-300/80 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-16 px-4 flex flex-col items-center justify-center text-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 text-zinc-400 flex items-center justify-center">
          <Trash2 className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            {searchQuery.trim()
              ? "No matching deleted items"
              : "Trash is empty"}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
            {searchQuery.trim()
              ? "Try adjusting your search query or switching category tabs."
              : isUpcomingModule
                ? `Soft-deleted ${activeCategory} items with status DELETED will automatically appear here once connected.`
                : "Items you soft-delete with status DELETED will appear here so you can review or restore them."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const typeMeta = ITEM_TYPE_META[item.type];
        const TypeIcon = typeMeta.icon;
        const priorityMeta = item.priority ? PRIORITY_CONFIG[item.priority] : null;
        const deletedLabel = formatDeletedAt(item.deletedAt);
        const isRestoring = restoringId === item.id;
        const isPurging = purgingId === item.id;
        const isBusy = isRestoring || isPurging;
        const canPurge =
          item.type === "task" ||
          item.type === "note" ||
          item.type === "habit";

        return (
          <motion.div
            key={`${item.type}-${item.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-4 sm:p-5 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-2 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${typeMeta.badge}`}
                >
                  <TypeIcon className="h-3 w-3" />
                  {typeMeta.label}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-bold uppercase tracking-wider">
                  {item.status}
                </span>
                {priorityMeta && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${priorityMeta.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                    {priorityMeta.label}
                  </span>
                )}
                {item.notificationType && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${
                      item.notificationType === "OVERDUE"
                        ? "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25"
                        : item.notificationType === "APPROACHING"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25"
                          : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
                    }`}
                  >
                    {item.notificationType}
                  </span>
                )}
                {item.tags?.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 break-words">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>

              {deletedLabel && (
                <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Deleted {deletedLabel}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => onRestore(item)}
                className="h-9 px-3.5 rounded-xl border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isRestoring ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                <span>{isRestoring ? "Restoring..." : "Restore"}</span>
              </Button>
              {canPurge && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => onPurge(item)}
                  aria-label={`Delete ${item.title} permanently`}
                  title="Delete permanently"
                  className="h-9 px-3.5 rounded-xl border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPurging ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>{isPurging ? "Deleting..." : "Delete"}</span>
                </Button>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
