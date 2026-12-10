"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, RefreshCw, Trash2 } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import { Tooltip } from "@/components/ui/tooltip";
import Pagination from "@/components/ui/pagination";
import PurgeItemModal from "@/components/trash/purge-item-modal";
import RestoreItemModal from "@/components/trash/restore-item-modal";
import TrashCategoryTabs from "@/components/trash/trash-category-tabs";
import TrashItemList from "@/components/trash/trash-item-list";
import type { UseTrashReturn } from "@/hooks/trash/use-trash";

export type TrashViewProps = UseTrashReturn;

export default function TrashView({
  isCheckingAuth,
  isInitialLoading,
  isFetching,
  isError,
  errorMessage,
  activeCategory,
  setActiveCategory,
  searchQuery,
  setSearchQuery,
  counts,
  filteredItems,
  pagination,
  restoringId,
  restoringTarget,
  isRestoring,
  purgingId,
  purgingTarget,
  isPurging,
  handleRefetch,
  handlePageChange,
  requestRestoreItem,
  cancelRestoreItem,
  confirmRestoreItem,
  requestPurgeItem,
  cancelPurgeItem,
  confirmPurgeItem,
}: TrashViewProps) {
  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between relative overflow-hidden transition-colors duration-300">
        <Navbar />

        {/* Floating Back to Dashboard Link */}
        <Link
          href="/"
          className="absolute top-24 left-6 md:left-8 inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors group z-20"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Dashboard</span>
        </Link>

        <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 max-w-6xl w-full mx-auto relative z-10">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading trash...</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-5"
            >
              {/* Header */}
              <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 p-6 shadow-xs">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                      <Trash2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                          Trash
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                          {counts.all} {counts.all === 1 ? "item" : "items"}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                        Lưu trữ các mục Task, Notification, Note, Habit và Expense đã xóa mềm (status DELETED).
                      </p>
                    </div>
                  </div>

                  <Tooltip content="Refresh trash">
                    <button
                      type="button"
                      onClick={handleRefetch}
                      disabled={isFetching}
                      aria-label="Refresh trash"
                      className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-center"
                    >
                      <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                    </button>
                  </Tooltip>
                </div>
              </div>

              <TrashCategoryTabs
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                counts={counts}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />

              <TrashItemList
                items={filteredItems}
                activeCategory={activeCategory}
                searchQuery={searchQuery}
                isInitialLoading={isInitialLoading}
                isError={isError}
                errorMessage={errorMessage}
                restoringId={restoringId}
                purgingId={purgingId}
                onRetry={handleRefetch}
                onRestore={requestRestoreItem}
                onPurge={requestPurgeItem}
              />

              {!isInitialLoading && (
                <Pagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                  isLoading={isFetching}
                  itemLabel="items"
                />
              )}
            </motion.div>
          )}
        </main>

        <RestoreItemModal
          item={restoringTarget}
          isRestoring={isRestoring}
          onCancel={cancelRestoreItem}
          onConfirm={confirmRestoreItem}
        />

        <PurgeItemModal
          item={purgingTarget}
          isPurging={isPurging}
          onCancel={cancelPurgeItem}
          onConfirm={confirmPurgeItem}
        />

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
