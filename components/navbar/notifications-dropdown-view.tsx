"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import NotificationDetailModal from "@/components/navbar/notification-detail-modal";
import NotificationItemRow from "@/components/navbar/notification-item-row";
import type {
  NotificationFilter,
  UseNotificationsDropdownReturn,
} from "@/hooks/navbar/use-notifications-dropdown";

const FILTER_TABS: readonly NotificationFilter[] = ["all", "unread"];

export type NotificationsDropdownViewProps = UseNotificationsDropdownReturn;

export default function NotificationsDropdownView({
  containerRef,
  open,
  filter,
  setFilter,
  notifications,
  pagination,
  unreadCount,
  deadlineSummary,
  isInitialLoading,
  isFetching,
  isMarkingAllRead,
  isError,
  errorMessage,
  handleToggleOpen,
  handleRefresh,
  handlePageChange,
  handleMarkAllRead,
  handleItemClick,
  markingUnreadIds,
  handleMarkNotificationUnread,
  deletingId,
  handleDeleteNotification,
  selectedNotification,
  handleCloseDetail,
  handleGoToRelatedItem,
  isItemRead,
}: NotificationsDropdownViewProps) {
  return (
    <div ref={containerRef} className="relative">
      <Tooltip content="Notifications">
        <button
          type="button"
          onClick={handleToggleOpen}
          aria-label="Notifications"
          aria-expanded={open}
          className={`relative h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
            open
              ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
          }`}
        >
          <Bell className="h-[19px] w-[19px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-none text-white bg-indigo-600 flex items-center justify-center ring-2 ring-white dark:ring-zinc-950 shadow-sm shadow-indigo-600/25">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </Tooltip>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white/95 dark:bg-zinc-950/95 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl shadow-zinc-900/10 dark:shadow-black/70 z-50 backdrop-blur-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-indigo-600 shadow-xs shadow-indigo-600/25">
                    {unreadCount}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={isMarkingAllRead}
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-600 hover:border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:text-white active:scale-[0.97] text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isMarkingAllRead ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCheck className="h-3.5 w-3.5" />
                    )}
                    <span>{isMarkingAllRead ? "Marking..." : "Mark all read"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isFetching}
                  title="Refresh notifications"
                  aria-label="Refresh notifications"
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Filter Tabs & Severity Summary */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-zinc-100 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40">
              <div className="flex items-center gap-1">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      filter === tab
                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {deadlineSummary &&
                (deadlineSummary.overdueCount > 0 ||
                  deadlineSummary.approachingCount > 0) && (
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    {deadlineSummary.overdueCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md border border-red-500/25 bg-red-500/15 text-red-600 dark:text-red-400">
                        {deadlineSummary.overdueCount} overdue
                      </span>
                    )}
                    {deadlineSummary.approachingCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-md border border-amber-500/25 bg-amber-500/15 text-amber-700 dark:text-amber-400">
                        {deadlineSummary.approachingCount} approaching
                      </span>
                    )}
                  </div>
                )}
            </div>

            {/* List Body */}
            <div className="max-h-80 overflow-y-auto p-1.5">
              {isError ? (
                <div className="py-8 px-4 flex flex-col items-center justify-center text-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {errorMessage}
                  </p>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="mt-1 px-3 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                  >
                    Try again
                  </button>
                </div>
              ) : isInitialLoading ? (
                <div className="flex flex-col gap-1.5 p-1 animate-pulse">
                  {[1, 2, 3].map((idx) => (
                    <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl">
                      <div className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
                        <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                  <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-400">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    You&apos;re all caught up!
                  </p>
                  <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                    {filter === "unread"
                      ? "No unread notifications right now."
                      : "No notifications yet."}
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {notifications.map((item) => (
                    <NotificationItemRow
                      key={item.id}
                      item={item}
                      isRead={isItemRead(item)}
                      isMarkingUnread={markingUnreadIds.includes(item.id)}
                      isDeleting={deletingId === item.id}
                      onClick={handleItemClick}
                      onMarkUnread={handleMarkNotificationUnread}
                      onDelete={handleDeleteNotification}
                    />
                  ))}
                </ul>
              )}
            </div>

            {/* Compact Pagination Footer */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-3 py-2 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/40 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span className="font-medium">
                  Page{" "}
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {pagination.page}
                  </strong>{" "}
                  / {pagination.pages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={pagination.page <= 1 || isFetching}
                    onClick={() => handlePageChange(pagination.page - 1)}
                    aria-label="Previous notifications page"
                    className="h-7 w-7 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.pages || isFetching}
                    onClick={() => handlePageChange(pagination.page + 1)}
                    aria-label="Next notifications page"
                    className="h-7 w-7 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <NotificationDetailModal
        item={selectedNotification}
        isRead={selectedNotification ? isItemRead(selectedNotification) : true}
        isMarkingUnread={Boolean(
          selectedNotification &&
            markingUnreadIds.includes(selectedNotification.id)
        )}
        isDeleting={Boolean(
          selectedNotification && deletingId === selectedNotification.id
        )}
        onClose={handleCloseDetail}
        onMarkUnread={handleMarkNotificationUnread}
        onDelete={handleDeleteNotification}
        onNavigate={handleGoToRelatedItem}
      />
    </div>
  );
}
