"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Loader2,
  LogOut,
  Trash2,
  UserMinus,
  X,
} from "lucide-react";
import type { PendingGroupAction } from "@/hooks/chat/use-group-members";

interface GroupActionConfirmModalProps {
  action: PendingGroupAction | null;
  groupName: string;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function GroupActionConfirmModal({
  action,
  groupName,
  isSubmitting,
  onClose,
  onConfirm,
}: GroupActionConfirmModalProps) {
  const open = Boolean(action);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  const copy = (() => {
    if (!action) return null;
    if (action.kind === "REMOVE_MEMBER") {
      return {
        title: "Remove Member",
        subject: action.memberName,
        description: `Are you sure you want to remove ${action.memberName} from "${groupName}"? They will immediately lose access to this conversation.`,
        confirmLabel: "Remove Member",
        submittingLabel: "Removing...",
        topBar: "from-amber-500 via-orange-500 to-rose-500",
        iconBg: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
        confirmBtn: "bg-rose-600 hover:bg-rose-700 text-white",
        Icon: UserMinus,
      };
    }
    if (action.kind === "LEAVE_GROUP") {
      return {
        title: "Leave Group",
        subject: groupName,
        description: `Are you sure you want to leave "${groupName}"? You won't receive new messages unless a member adds you back.`,
        confirmLabel: "Leave Group",
        submittingLabel: "Leaving...",
        topBar: "from-amber-500 via-orange-500 to-rose-500",
        iconBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
        confirmBtn: "bg-rose-600 hover:bg-rose-700 text-white",
        Icon: LogOut,
      };
    }
    return {
      title: "Disband Group",
      subject: groupName,
      description:
        "Are you sure you want to disband this group? All members will lose access.",
      confirmLabel: "Disband Group",
      submittingLabel: "Disbanding...",
      topBar: "from-rose-500 via-red-500 to-orange-500",
      iconBg: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
      confirmBtn: "bg-rose-600 hover:bg-rose-700 text-white",
      Icon: Trash2,
    };
  })();

  const ConfirmIcon = copy?.Icon ?? AlertTriangle;

  return (
    <AnimatePresence>
      {open && copy && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="group-action-confirm-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => !isSubmitting && onClose()}
            className="fixed inset-0 bg-zinc-950/60 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden p-6"
          >
            <div
              className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${copy.topBar}`}
            />

            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              aria-label="Close confirmation modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div
                className={`h-12 w-12 rounded-2xl flex items-center justify-center ${copy.iconBg}`}
              >
                <AlertTriangle className="h-6 w-6" />
              </div>

              <h2
                id="group-action-confirm-title"
                className="mt-4 text-lg font-extrabold text-zinc-950 dark:text-white"
              >
                {copy.title}
              </h2>

              <p className="mt-1 text-xs font-bold text-rose-600 dark:text-rose-400 truncate max-w-full">
                {copy.subject}
              </p>

              <p className="mt-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {copy.description}
              </p>

              <div className="mt-6 w-full flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="flex-1 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onConfirm}
                  className={`flex-1 h-10 rounded-xl text-xs font-bold shadow-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${copy.confirmBtn}`}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ConfirmIcon className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isSubmitting ? copy.submittingLabel : copy.confirmLabel}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
