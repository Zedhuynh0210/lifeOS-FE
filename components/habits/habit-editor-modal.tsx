"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import HabitAppearanceFields from "@/components/habits/habit-appearance-fields";
import {
  useHabitEditorModal,
  type UseHabitEditorModalParams,
} from "@/hooks/habits/use-habit-editor-modal";

interface HabitEditorModalProps extends UseHabitEditorModalParams {
  open: boolean;
}

function HabitEditorModalInner(props: Omit<HabitEditorModalProps, "open">) {
  const { habit, isSubmitting = false, onClose } = props;
  const modal = useHabitEditorModal(props);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={habit ? "Edit habit" : "Create habit"}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={!isSubmitting ? onClose : undefined}
        className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: modal.color }}
        />

        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            {habit ? "Edit Habit" : "Create New Habit"}
          </h2>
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

        <form onSubmit={modal.handleSubmit} className="p-6 flex flex-col gap-4">
          {modal.error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold">
              {modal.error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Habit Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              autoFocus
              disabled={isSubmitting}
              value={modal.name}
              onChange={(e) => {
                modal.setName(e.target.value);
                if (modal.error) modal.setError("");
              }}
              placeholder="e.g. Read Books, Morning Deep Work..."
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:opacity-60"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              disabled={isSubmitting}
              value={modal.description}
              onChange={(e) => modal.setDescription(e.target.value)}
              placeholder="Brief details or cue for this habit..."
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-none disabled:opacity-60"
            />
          </div>

          <HabitAppearanceFields
            isEditMode={Boolean(habit)}
            name={modal.name}
            frequency={modal.frequency}
            targetCount={modal.targetCount}
            existingIcon={habit?.icon}
            iconFile={modal.iconFile}
            iconPreviewUrl={modal.iconPreviewUrl}
            color={modal.color}
            disabled={isSubmitting}
            onSelectIconFile={modal.handleSelectIconFile}
            onColorChange={modal.setColor}
            onValidationError={modal.setError}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Frequency
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800">
                {(["DAILY", "WEEKLY"] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => modal.setFrequency(freq)}
                    className={`h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                      modal.frequency === freq
                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    {freq === "DAILY" ? "Daily" : "Weekly"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Target (
                {modal.frequency === "DAILY" ? "times / day" : "sessions / week"}
                )
              </label>
              <div className="h-10 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isSubmitting || modal.targetCount <= 1}
                  onClick={() => modal.setTargetCount(modal.targetCount - 1)}
                  aria-label="Decrease target count"
                  className="h-7 w-7 rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 cursor-pointer disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  min={1}
                  step={1}
                  disabled={isSubmitting}
                  value={modal.targetCount}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    if (Number.isFinite(parsed) && parsed >= 1) {
                      modal.setTargetCount(parsed);
                    } else if (e.target.value === "") {
                      modal.setTargetCount(1);
                    }
                  }}
                  aria-label="Target count"
                  className="w-16 text-center bg-transparent text-sm font-extrabold text-zinc-900 dark:text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  disabled={isSubmitting || modal.targetCount >= modal.maxTargetCount}
                  onClick={() => modal.setTargetCount(modal.targetCount + 1)}
                  aria-label="Increase target count"
                  className="h-7 w-7 rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {habit && (
            <label className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 px-3.5 py-2.5 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Active Habit
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Paused habits won&apos;t count toward your daily progress.
                </p>
              </div>
              <input
                type="checkbox"
                disabled={isSubmitting}
                checked={modal.isActive}
                onChange={(e) => modal.setIsActive(e.target.checked)}
                className="h-4 w-4 accent-indigo-600 cursor-pointer"
              />
            </label>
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
              className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{habit ? "Saving..." : "Creating..."}</span>
                </>
              ) : habit ? (
                "Save Changes"
              ) : (
                "Create Habit"
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function HabitEditorModal({
  open,
  ...rest
}: HabitEditorModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <HabitEditorModalInner
          key={rest.habit ? `edit-habit-${rest.habit.id}` : "new-habit"}
          {...rest}
        />
      )}
    </AnimatePresence>
  );
}
