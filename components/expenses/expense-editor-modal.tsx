"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Loader2, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExpenseEditorSelectors from "@/components/expenses/expense-editor-selectors";
import { formatCurrencyAmount } from "@/components/navbar/calendar-modal-expenses-tab";
import { useExpenseEditorModal } from "@/hooks/expenses/use-expense-editor-modal";
import type { CategoryItem } from "@/types/category";
import type { CreateExpensePayload, ExpenseItem } from "@/types/expense";

interface ExpenseEditorModalProps {
  open: boolean;
  expense?: ExpenseItem | null;
  defaultDate: string;
  categories: CategoryItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onQuickCreateCategory: () => void;
  onSubmit: (
    payload: CreateExpensePayload,
    existingId?: string
  ) => Promise<void>;
}

export default function ExpenseEditorModal({
  open,
  expense = null,
  defaultDate,
  categories,
  isSubmitting,
  onClose,
  onQuickCreateCategory,
  onSubmit,
}: ExpenseEditorModalProps) {
  const {
    isEditing,
    type,
    amountInput,
    parsedAmount,
    categoryId,
    matchingCategories,
    paymentMethod,
    dateInput,
    note,
    error,
    setCategoryId,
    setPaymentMethod,
    setDateInput,
    setNote,
    handleTypeChange,
    handleAmountChange,
    handleFormSubmit,
  } = useExpenseEditorModal({
    open,
    expense,
    defaultDate,
    categories,
    isSubmitting,
    onClose,
    onSubmit,
  });

  const isIncome = type === "INCOME";
  const accentColor = isIncome ? "#10B981" : "#EF4444";

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEditing ? "Edit transaction" : "Create transaction"}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => !isSubmitting && onClose()}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div
              className="h-1.5 w-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />

            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${accentColor}18`,
                    borderColor: `${accentColor}35`,
                    color: accentColor,
                  }}
                >
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-zinc-900 dark:text-white truncate">
                    {isEditing ? "Edit Transaction" : "New Transaction"}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Record an income or expense entry
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-4"
            >
              {/* Type Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => handleTypeChange("EXPENSE")}
                  className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    !isIncome
                      ? "bg-red-600 text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange("INCOME")}
                  className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isIncome
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  <ArrowDownLeft className="h-3.5 w-3.5" />
                  Income
                </button>
              </div>

              {/* Amount + Date Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="expense-amount"
                    className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                  >
                    Amount *
                  </label>
                  <input
                    id="expense-amount"
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={amountInput}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="50000"
                    className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-sm font-bold text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  />
                  {parsedAmount > 0 && (
                    <p
                      className="text-[11px] font-bold"
                      style={{ color: accentColor }}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrencyAmount(parsedAmount)}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="expense-date"
                    className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                  >
                    Date *
                  </label>
                  <input
                    id="expense-date"
                    type="date"
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                  />
                </div>
              </div>

              <ExpenseEditorSelectors
                type={type}
                categoryId={categoryId}
                matchingCategories={matchingCategories}
                paymentMethod={paymentMethod}
                onSelectCategory={setCategoryId}
                onSelectPaymentMethod={setPaymentMethod}
                onQuickCreateCategory={onQuickCreateCategory}
              />

              {/* Note */}
              <div className="space-y-1.5">
                <label
                  htmlFor="expense-note"
                  className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  Note
                </label>
                <input
                  id="expense-note"
                  type="text"
                  maxLength={200}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Lunch, Coffee, Monthly salary..."
                  className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || matchingCategories.length === 0}
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isSubmitting
                    ? isEditing
                      ? "Saving..."
                      : "Saving..."
                    : isEditing
                      ? "Save Changes"
                      : "Add Transaction"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
