"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Sun,
} from "lucide-react";
import CalendarModalDayPreview from "@/components/navbar/calendar-modal-day-preview";
import { formatVnDateKeyToDisplay } from "@/lib/date";
import type { UseCalendarModalReturn } from "@/hooks/navbar/use-calendar-modal";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type CalendarModalViewProps = UseCalendarModalReturn;

export default function CalendarModalView({
  modalRef,
  isOpen,
  todayKey,
  selectedDate,
  month,
  year,
  cells,
  activeTab,
  setActiveTab,
  dayTasks,
  dayHabits,
  dayNotes,
  dayNoteFolders,
  dayExpenses,
  dayCategories,
  daySummary,
  isDayLoading,
  isDayFetching,
  handlePrevMonth,
  handleNextMonth,
  handleSelectDate,
  handleJumpToToday,
  handleOpenNoDeadline,
  handleClose,
}: CalendarModalViewProps) {
  if (typeof document === "undefined") return null;

  const isTodaySelected = selectedDate === todayKey;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Soft Backdrop below Navbar */}
          <motion.div
            key="calendar-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="fixed inset-x-0 top-[74px] bottom-0 z-[55] bg-zinc-950/20 dark:bg-black/45 backdrop-blur-[1px]"
          />

          {/* Roll-down / Roll-up Compact Calendar Modal */}
          <motion.div
            key="calendar-modal-panel"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Global Calendar Date Picker"
            style={{ transformOrigin: "top right" }}
            initial={{ opacity: 0, scaleY: 0.72, y: -14 }}
            animate={{ opacity: 1, scaleY: 1, y: 0 }}
            exit={{ opacity: 0, scaleY: 0.72, y: -14 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[78px] right-4 sm:right-6 lg:right-8 z-[60] w-[calc(100vw-2rem)] sm:w-[420px] max-h-[calc(100vh-96px)] overflow-y-auto custom-scrollbar rounded-2xl bg-white/95 dark:bg-zinc-950/95 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl shadow-zinc-900/15 dark:shadow-black/75 backdrop-blur-xl"
          >
            <div className="p-4 flex flex-col gap-3">
              {/* Header */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-100 dark:border-zinc-800/80">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <CalendarDays className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                        {MONTH_NAMES[month - 1] ?? `Month ${month}`} {year}
                      </h2>
                      {(isDayLoading || isDayFetching) && (
                        <Loader2 className="h-3.5 w-3.5 text-indigo-500 animate-spin" />
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {isTodaySelected
                        ? `Today • ${formatVnDateKeyToDisplay(selectedDate)}`
                        : formatVnDateKeyToDisplay(selectedDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleJumpToToday}
                    className="inline-flex items-center gap-1 h-7.5 px-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-600 text-zinc-700 dark:text-zinc-200 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Sun className="h-3 w-3" />
                    <span>Today</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Previous month"
                    className="h-7.5 w-7.5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Next month"
                    className="h-7.5 w-7.5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Compact Month Grid (numbers only, zero dots/badges) */}
              <div className="flex flex-col gap-1">
                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAY_LABELS.map((label) => (
                    <div
                      key={label}
                      className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 py-1"
                    >
                      {label}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {cells.map((cell) => (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => handleSelectDate(cell.dateKey)}
                      className={`h-8.5 w-full rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        cell.isSelected
                          ? "bg-indigo-600 text-white font-bold shadow-sm shadow-indigo-600/25"
                          : cell.isToday
                            ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/40 font-bold hover:bg-indigo-500/20"
                            : cell.inCurrentMonth
                              ? "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                              : "text-zinc-400/50 dark:text-zinc-600 hover:bg-zinc-100/50 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      {cell.day}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Day Details from GET /calendar/day */}
              <CalendarModalDayPreview
                activeTab={activeTab}
                onTabChange={setActiveTab}
                dayTasks={dayTasks}
                dayHabits={dayHabits}
                dayNotes={dayNotes}
                dayNoteFolders={dayNoteFolders}
                dayExpenses={dayExpenses}
                dayCategories={dayCategories}
                daySummary={daySummary}
                isLoading={isDayLoading}
              />

              {/* Footer Shortcut */}
              <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
                <button
                  type="button"
                  onClick={handleOpenNoDeadline}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                >
                  <Inbox className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Unscheduled</span>
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
