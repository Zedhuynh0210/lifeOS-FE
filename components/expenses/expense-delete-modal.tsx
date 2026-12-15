"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import type { ExpenseItem } from "@/types/expense";

interface ExpenseDeleteModalProps {
  expense: ExpenseItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ExpenseDeleteModal({
  expense,
  isDeleting,
  onCancel,
  onConfirm,
}: ExpenseDeleteModalProps) {
  useEffect(() => {
    if (!expense) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expense, isDeleting, onCancel]);

  const isIncome = expense?.type === "INCOME";
  const label = expense
    ? `${isIncome ? "+" : "-"}${formatCurrencyAmount(expense.amount)}${expense.note ? ` · ${expense.note}` : ""}`
    : "";

  return (
    <AnimatePresence>
      {expense && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Delete transaction"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => !isDeleting && onCancel()}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative z-10 w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-500/12 border border-red-500/25 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                  Delete Transaction?
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  Move{" "}
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    &ldquo;{label}&rdquo;
                  </span>{" "}
                  to Trash? You can restore it anytime from Trash.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={onCancel}
                className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={isDeleting}
                onClick={onConfirm}
                className="h-9 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
