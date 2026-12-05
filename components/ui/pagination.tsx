"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

export const DEFAULT_PAGE_LIMIT = 10;

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export function buildClientPagination(
  total: number,
  page: number,
  limit = DEFAULT_PAGE_LIMIT
): PaginationMeta {
  const safeLimit = Math.max(1, limit);
  const pages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(1, page), pages);
  return {
    total,
    page: safePage,
    limit: safeLimit,
    pages,
  };
}

export function normalizePagination(
  raw: Partial<PaginationMeta> | undefined,
  fallbackTotal: number,
  fallbackPage = 1,
  fallbackLimit = DEFAULT_PAGE_LIMIT
): PaginationMeta {
  const limit =
    typeof raw?.limit === "number" && raw.limit > 0 ? raw.limit : fallbackLimit;
  const total =
    typeof raw?.total === "number" && raw.total >= 0 ? raw.total : fallbackTotal;
  const pages =
    typeof raw?.pages === "number" && raw.pages > 0
      ? raw.pages
      : Math.max(1, Math.ceil(total / limit));
  const page =
    typeof raw?.page === "number" && raw.page > 0
      ? Math.min(raw.page, pages)
      : Math.min(Math.max(1, fallbackPage), pages);

  return { total, page, limit, pages };
}

function getVisiblePages(current: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (current > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  itemLabel?: string;
  className?: string;
}

export default function Pagination({
  pagination,
  onPageChange,
  isLoading = false,
  itemLabel = "items",
  className = "",
}: PaginationProps) {
  const { total, page, limit, pages } = pagination;

  if (total <= 0) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);
  const visiblePages = getVisiblePages(page, pages);
  const canGoPrev = page > 1 && !isLoading;
  const canGoNext = page < pages && !isLoading;

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs ${className}`}
    >
      {/* Range Summary */}
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 text-center sm:text-left">
        Showing{" "}
        <span className="font-bold text-zinc-900 dark:text-zinc-100">
          {startItem}–{endItem}
        </span>{" "}
        of{" "}
        <span className="font-bold text-zinc-900 dark:text-zinc-100">
          {total}
        </span>{" "}
        {itemLabel}
      </p>

      {/* Page Controls */}
      <div className="flex items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="h-9 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        <div className="flex items-center gap-1">
          {visiblePages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="h-9 w-8 flex items-center justify-center text-zinc-400"
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  if (entry !== page) onPageChange(entry);
                }}
                aria-current={entry === page ? "page" : undefined}
                className={`h-9 min-w-[36px] px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:cursor-not-allowed ${
                  entry === page
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="h-9 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
