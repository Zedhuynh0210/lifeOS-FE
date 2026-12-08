"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flame,
  Inbox,
  Loader2,
  Sun,
} from "lucide-react";
import CalendarDayCell from "@/components/calendar/calendar-day-cell";
import { formatVnDateKeyToDisplay } from "@/lib/date";
import type { UseCalendarModalReturn } from "@/hooks/navbar/use-calendar-modal";

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

export type CalendarModalViewProps = UseCalendarModalReturn;

export default function CalendarModalView({
  modalRef,
  isOpen,
  todayKey,
  selectedDate,
  month,
  year,
  cells,
  noDeadlineTasksCount,
  isLoading,
  isFetching,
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

          {/* Roll-down / Roll-up Calendar Modal */}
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
            className="fixed top-[78px] right-4 sm:right-6 lg:right-8 z-[60] w-[calc(100vw-2rem)] sm:w-[460px] md:w-[520px] max-h-[calc(100vh-96px)] overflow-y-auto custom-scrollbar rounded-2xl bg-white/95 dark:bg-zinc-950/95 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl shadow-zinc-900/15 dark:shadow-black/75 backdrop-blur-xl"
          >
            <div className="p-4 flex flex-col gap-3.5">
              {/* Header */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <CalendarDays className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                        Tháng {month}, {year}
                      </h2>
                      {(isLoading || isFetching) && (
                        <Loader2 className="h-3.5 w-3.5 text-indigo-500 animate-spin" />
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Đang chọn:{" "}
                      <strong className="text-indigo-600 dark:text-indigo-400">
                        {isTodaySelected
                          ? `Hôm nay (${formatVnDateKeyToDisplay(selectedDate)})`
                          : formatVnDateKeyToDisplay(selectedDate)}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleJumpToToday}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-600 text-zinc-700 dark:text-zinc-200 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Sun className="h-3 w-3" />
                    <span>Hôm nay</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Tháng trước"
                    className="h-8 w-8 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Tháng sau"
                    className="h-8 w-8 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAY_LABELS.map((label) => (
                  <div
                    key={label}
                    className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 py-0.5"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Day Cells Grid */}
              <div className="grid grid-cols-7 gap-1.5">
                {cells.map((cell) => (
                  <CalendarDayCell
                    key={cell.dateKey}
                    cell={cell}
                    onSelect={handleSelectDate}
                  />
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10px] text-zinc-500 dark:text-zinc-400 pt-1">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Quá hạn
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Xong hết
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Đang làm
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-2.5 w-2.5 text-amber-500" />
                  Habits
                </span>
                <span className="inline-flex items-center gap-1">
                  <FileText className="h-2.5 w-2.5 text-sky-500" />
                  Notes
                </span>
              </div>

              {/* Footer Shortcuts */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                <button
                  type="button"
                  onClick={handleOpenNoDeadline}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                >
                  <Inbox className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Chưa xếp lịch</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold leading-none">
                    {noDeadlineTasksCount}
                  </span>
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
