"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryIcon from "@/components/expenses/category-icon";
import { useCategoryEditorModal } from "@/hooks/expenses/use-category-editor-modal";
import {
  CATEGORY_COLOR_PALETTE,
  CATEGORY_ICON_OPTIONS,
  type CategoryItem,
  type CategoryType,
  type CreateCategoryPayload,
} from "@/types/category";

interface CategoryEditorModalProps {
  open: boolean;
  category?: CategoryItem | null;
  defaultType?: CategoryType;
  existingCategories: CategoryItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: CreateCategoryPayload,
    existingId?: string
  ) => Promise<void>;
}

export default function CategoryEditorModal({
  open,
  category = null,
  defaultType = "EXPENSE",
  existingCategories,
  isSubmitting,
  onClose,
  onSubmit,
}: CategoryEditorModalProps) {
  const {
    isEditing,
    name,
    type,
    icon,
    color,
    error,
    setIcon,
    setColor,
    handleTypeChange,
    handleNameChange,
    handleFormSubmit,
  } = useCategoryEditorModal({
    open,
    category,
    defaultType,
    existingCategories,
    isSubmitting,
    onClose,
    onSubmit,
  });

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEditing ? "Edit category" : "Create category"}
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
            <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: color }} />

            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${color}18`,
                    borderColor: `${color}35`,
                    color,
                  }}
                >
                  <CategoryIcon icon={icon} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-zinc-900 dark:text-white truncate">
                    {isEditing ? "Edit Category" : "New Category"}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {isEditing
                      ? "Update category name, type, icon, or color"
                      : "Organize your income and expense transactions"}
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
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Category Type
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => handleTypeChange("EXPENSE")}
                    className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      type === "EXPENSE"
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
                      type === "INCOME"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                    Income
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="category-name"
                  className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  Category Name *
                </label>
                <input
                  id="category-name"
                  type="text"
                  autoFocus
                  maxLength={60}
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder={
                    type === "INCOME"
                      ? "e.g., Salary, Freelance, Dividends"
                      : "e.g., Food & Dining, Transport, Rent"
                  }
                  className="w-full h-10 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Icon
                </label>
                <div className="grid grid-cols-7 gap-1.5">
                  {CATEGORY_ICON_OPTIONS.map((opt) => {
                    const selected = icon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        title={opt.label}
                        onClick={() => setIcon(opt.key)}
                        className={`h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          selected
                            ? "text-white shadow-xs scale-[1.03]"
                            : "border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 dark:text-zinc-400 hover:border-indigo-500/40"
                        }`}
                        style={
                          selected
                            ? { backgroundColor: color, borderColor: color }
                            : undefined
                        }
                      >
                        <CategoryIcon icon={opt.key} className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Accent Color
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {CATEGORY_COLOR_PALETTE.map((swatch) => {
                    const selected =
                      color.toUpperCase() === swatch.hex.toUpperCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        aria-label={`Select ${swatch.name} color`}
                        onClick={() => setColor(swatch.hex)}
                        className={`h-7 w-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                          selected
                            ? "ring-2 ring-offset-2 ring-zinc-900 dark:ring-white dark:ring-offset-zinc-900 scale-110"
                            : "hover:scale-110"
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      >
                        {selected && (
                          <Check className="h-3.5 w-3.5 text-white stroke-[3]" />
                        )}
                      </button>
                    );
                  })}
                </div>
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
                  disabled={isSubmitting}
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isSubmitting
                    ? isEditing
                      ? "Saving..."
                      : "Creating..."
                    : isEditing
                      ? "Save Changes"
                      : "Create Category"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
