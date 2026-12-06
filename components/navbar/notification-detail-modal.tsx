"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatVnDateTime } from "@/lib/date";
import type { ApiNotificationType, NotificationItem } from "@/types/notification";

interface DetailTheme {
  label: string;
  topBar: string;
  iconBox: string;
  badge: string;
  messageBox: string;
}

function getDetailTheme(type: ApiNotificationType): DetailTheme {
  const normalized = (type || "").toUpperCase();

  if (normalized === "OVERDUE") {
    return {
      label: "Overdue",
      topBar: "from-red-500 via-rose-500 to-orange-500",
      iconBox: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25",
      badge: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25",
      messageBox:
        "bg-red-50/70 dark:bg-red-500/10 border-red-200/80 dark:border-red-500/25",
    };
  }

  if (normalized === "APPROACHING") {
    return {
      label: "Approaching",
      topBar: "from-amber-500 via-yellow-500 to-orange-500",
      iconBox:
        "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
      badge:
        "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25",
      messageBox:
        "bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/25",
    };
  }

  return {
    label: normalized || "Notification",
    topBar: "from-indigo-500 via-violet-500 to-emerald-500",
    iconBox:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    badge:
      "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    messageBox:
      "bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200/80 dark:border-zinc-800/80",
  };
}

function DetailIcon({ type }: { type: ApiNotificationType }) {
  const normalized = (type || "").toUpperCase();
  if (normalized === "OVERDUE") return <AlertTriangle className="h-5 w-5" />;
  if (normalized === "APPROACHING") return <Clock className="h-5 w-5" />;
  return <BellRing className="h-5 w-5" />;
}

interface NotificationDetailModalProps {
  item: NotificationItem | null;
  isRead: boolean;
  isMarkingUnread: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onMarkUnread: (item: NotificationItem) => void;
  onDelete: (item: NotificationItem) => void;
  onNavigate: () => void;
}

export default function NotificationDetailModal({
  item,
  isRead,
  isMarkingUnread,
  isDeleting,
  onClose,
  onMarkUnread,
  onDelete,
  onNavigate,
}: NotificationDetailModalProps) {
  const isBusy = isDeleting || isMarkingUnread;

  useEffect(() => {
    if (!item) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isBusy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, isBusy, onClose]);

  if (typeof document === "undefined") return null;

  const theme = item ? getDetailTheme(item.type) : null;
  const createdAtLabel = item ? formatVnDateTime(item.createdAt) : null;

  return createPortal(
    <AnimatePresence>
      {item && theme && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notification-detail-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={!isBusy ? onClose : undefined}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          {/* Detail Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div
              className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${theme.topBar}`}
            />

            <div className="p-6 flex flex-col gap-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconBox}`}
                  >
                    <DetailIcon type={item.type} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${theme.badge}`}
                      >
                        {theme.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          isRead
                            ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                            : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                        }`}
                      >
                        {isRead ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Mail className="h-3 w-3" />
                        )}
                        {isRead ? "Read" : "Unread"}
                      </span>
                    </div>
                    <h2
                      id="notification-detail-title"
                      className="text-base font-bold text-zinc-900 dark:text-white break-words"
                    >
                      {item.title}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notification details"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Message Body */}
              <div className={`rounded-xl border px-4 py-3.5 ${theme.messageBox}`}>
                <p className="text-sm text-zinc-800 dark:text-zinc-100 leading-relaxed whitespace-pre-wrap break-words">
                  {item.message}
                </p>
              </div>

              {/* Metadata */}
              {createdAtLabel && (
                <div className="flex items-center text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    {createdAtLabel}
                  </span>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex-wrap">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onDelete(item)}
                    className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                  </button>

                  {isRead && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onMarkUnread(item)}
                      className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isMarkingUnread ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Mail className="h-3.5 w-3.5" />
                      )}
                      <span>{isMarkingUnread ? "Marking..." : "Mark unread"}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={onClose}
                    className="h-9 px-3.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    disabled={isBusy}
                    onClick={onNavigate}
                    className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{item.taskId ? "Go to Tasks" : "Go to Dashboard"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
