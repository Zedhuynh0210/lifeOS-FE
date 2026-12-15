"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  Pencil,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryIcon from "@/components/expenses/category-icon";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import { formatVnDateTime } from "@/lib/date";
import type { CategoryItem } from "@/types/category";
import { formatPaymentMethodLabel, type ExpenseItem } from "@/types/expense";

interface ExpenseDetailModalProps {
  expense: ExpenseItem | null;
  categories: CategoryItem[];
  isLoading: boolean;
  onClose: () => void;
  onEdit: (expense: ExpenseItem) => void;
  onDelete: (expense: ExpenseItem) => void;
}

export default function ExpenseDetailModal({
  expense,
  categories,
  isLoading,
  onClose,
  onEdit,
  onDelete,
}: ExpenseDetailModalProps) {
  useEffect(() => {
    if (!expense) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expense, onClose]);

  const isIncome = expense?.type === "INCOME";
  const accentColor = isIncome ? "#10B981" : "#EF4444";
  const category = expense
    ? (expense.category ??
      (expense.categoryId
        ? categories.find((c) => c.id === expense.categoryId)
        : null))
    : null;
  const txDateLabel = formatVnDateTime(expense?.transactionDate);
  const createdAtLabel = formatVnDateTime(expense?.createdAt);

  return (
    <AnimatePresence>
      {expense && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Transaction details"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div
              className="h-1.5 w-full"
              style={{ backgroundColor: accentColor }}
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
                  style={{
                    backgroundColor: `${category?.color || accentColor}18`,
                    borderColor: `${category?.color || accentColor}35`,
                    color: category?.color || accentColor,
                  }}
                >
                  {category?.icon ? (
                    <CategoryIcon
                      icon={category.icon}
                      alt={category.name}
                      className="h-5 w-5"
                    />
                  ) : isIncome ? (
                    <ArrowDownLeft className="h-5 w-5" />
                  ) : (
                    <ArrowUpRight className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        isIncome
                          ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                          : "bg-red-500/12 text-red-600 dark:text-red-400"
                      }`}
                    >
                      {expense.type}
                    </span>
                    {isLoading && (
                      <Loader2 className="h-3.5 w-3.5 text-indigo-500 animate-spin" />
                    )}
                  </div>
                  <p
                    className={`text-2xl font-extrabold mt-0.5 ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrencyAmount(expense.amount)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close transaction details"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-3.5">
              <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 divide-y divide-zinc-200/60 dark:divide-zinc-800/70 text-xs">
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-medium">
                    <Tag className="h-3.5 w-3.5" />
                    Category
                  </span>
                  {category ? (
                    <span className="inline-flex items-center gap-1.5 font-bold text-zinc-900 dark:text-white">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: category.color || "#6366f1",
                        }}
                      />
                      {category.name}
                    </span>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-medium">
                    <CreditCard className="h-3.5 w-3.5" />
                    Payment Method
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    {formatPaymentMethodLabel(expense.paymentMethod) || "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-medium">
                    <Calendar className="h-3.5 w-3.5" />
                    Transaction Date
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    {txDateLabel || "—"}
                  </span>
                </div>

                {createdAtLabel && (
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      Recorded At
                    </span>
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">
                      {createdAtLabel}
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  <FileText className="h-3 w-3" />
                  Note
                </span>
                <p className="text-sm text-zinc-800 dark:text-zinc-100 leading-relaxed whitespace-pre-wrap break-words">
                  {expense.note || "No note added for this transaction."}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-2 px-6 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onEdit(expense)}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onDelete(expense)}
                  className="h-9 px-3 rounded-xl border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
