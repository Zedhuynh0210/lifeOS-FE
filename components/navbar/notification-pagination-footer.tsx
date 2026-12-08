"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/components/ui/pagination";

interface NotificationPaginationFooterProps {
  pagination: PaginationMeta;
  pageNumbers: Array<number | "...">;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}

export default function NotificationPaginationFooter({
  pagination,
  pageNumbers,
  isFetching,
  onPageChange,
}: NotificationPaginationFooterProps) {
  if (pagination.total <= 0) return null;

  const start = (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/40 text-[11px] text-zinc-500 dark:text-zinc-400">
      <span className="font-medium shrink-0">
        <strong className="text-zinc-800 dark:text-zinc-200">
          {start}–{end}
        </strong>{" "}
        / {pagination.total}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={pagination.page <= 1 || isFetching}
          onClick={() => onPageChange(pagination.page - 1)}
          aria-label="Previous notifications page"
          className="h-6.5 w-6.5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {pageNumbers.map((token, idx) =>
          token === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1 text-zinc-400 select-none"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              disabled={isFetching}
              onClick={() => onPageChange(token)}
              className={`min-w-[26px] h-6.5 px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                token === pagination.page
                  ? "bg-indigo-600 text-white shadow-xs shadow-indigo-600/25"
                  : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          disabled={pagination.page >= pagination.pages || isFetching}
          onClick={() => onPageChange(pagination.page + 1)}
          aria-label="Next notifications page"
          className="h-6.5 w-6.5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
