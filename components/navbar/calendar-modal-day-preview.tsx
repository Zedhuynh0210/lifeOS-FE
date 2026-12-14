"use client";

import {
  CheckCircle2,
  Circle,
  FileText,
  Flame,
  ListTodo,
  Pin,
  Wallet,
} from "lucide-react";
import CalendarModalExpensesTab from "@/components/navbar/calendar-modal-expenses-tab";
import type { CalendarModalDayTab } from "@/hooks/navbar/use-calendar-modal";
import type {
  CalendarExpenseCategory,
  CalendarExpenseItem,
  CalendarHabitItem,
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";
import type { KanbanTask, TaskPriority, TaskStatus } from "@/types/task";

const TASK_STATUS_LABEL: Record<TaskStatus, { label: string; style: string }> = {
  TODO: { label: "To Do", style: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300" },
  IN_PROGRESS: { label: "Doing", style: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
  IN_REVIEW: { label: "Review", style: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  DONE: { label: "Done", style: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  urgent: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
  high: "text-red-600 dark:text-red-400 bg-red-500/10",
  medium: "text-amber-700 dark:text-amber-400 bg-amber-500/10",
  low: "text-sky-600 dark:text-sky-400 bg-sky-500/10",
};

const ROW_CLASS =
  "w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50";

interface CalendarModalDayPreviewProps {
  activeTab: CalendarModalDayTab;
  onTabChange: (tab: CalendarModalDayTab) => void;
  dayTasks: KanbanTask[];
  dayHabits: CalendarHabitItem[];
  dayNotes: CalendarNoteItem[];
  dayNoteFolders: CalendarNoteFolder[];
  dayExpenses: CalendarExpenseItem[];
  dayCategories: CalendarExpenseCategory[];
  daySummary: {
    tasksCount: number;
    habitsCompleted: number;
    habitsTotal: number;
    notesCount: number;
    expensesCount: number;
    totalIncome: number;
    totalExpense: number;
    balance: number;
  };
  isLoading: boolean;
}

export default function CalendarModalDayPreview({
  activeTab,
  onTabChange,
  dayTasks,
  dayHabits,
  dayNotes,
  dayNoteFolders,
  dayExpenses,
  dayCategories,
  daySummary,
  isLoading,
}: CalendarModalDayPreviewProps) {
  const folderMap = new Map(dayNoteFolders.map((f) => [f.id, f]));

  const tabs: Array<{
    id: CalendarModalDayTab;
    label: string;
    badge: string;
    icon: typeof ListTodo;
  }> = [
    { id: "tasks", label: "Tasks", badge: String(daySummary.tasksCount), icon: ListTodo },
    { id: "habits", label: "Habits", badge: `${daySummary.habitsCompleted}/${daySummary.habitsTotal}`, icon: Flame },
    { id: "notes", label: "Notes", badge: String(daySummary.notesCount), icon: FileText },
    { id: "expenses", label: "Expenses", badge: String(daySummary.expensesCount), icon: Wallet },
  ];

  return (
    <div className="flex flex-col gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span className="truncate">{tab.label}</span>
              <span
                className={`px-1 py-0.5 rounded-full text-[9px] font-bold leading-none shrink-0 ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      <div className="max-h-56 overflow-y-auto custom-scrollbar pr-0.5">
        {isLoading ? (
          <div className="flex flex-col gap-1.5 animate-pulse">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-11 rounded-xl bg-zinc-100 dark:bg-zinc-900/80" />
            ))}
          </div>
        ) : activeTab === "tasks" ? (
          dayTasks.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
              No tasks for this day.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {dayTasks.map((task) => {
                const statusInfo = TASK_STATUS_LABEL[task.status];
                const isDone = task.status === "DONE";
                return (
                  <li key={task.id} className={ROW_CLASS}>
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-semibold truncate ${
                          isDone ? "line-through text-zinc-400 dark:text-zinc-500" : "text-zinc-800 dark:text-zinc-100"
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${PRIORITY_STYLE[task.priority]}`}>
                        {task.priority}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${statusInfo.style}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : activeTab === "habits" ? (
          dayHabits.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
              No habits for this day.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {dayHabits.map((habit) => {
                const isWeekly = habit.frequency.toUpperCase() === "WEEKLY";
                const streakUnit = isWeekly ? "w" : "d";
                const badgeText = isWeekly
                  ? habit.isWeeklyCompleted
                    ? "Done this week"
                    : habit.isCheckedInToday
                      ? "Done today"
                      : `${habit.checkinCount}/${habit.targetCount} wk`
                  : habit.isCheckedIn
                    ? "Done"
                    : "Pending";
                return (
                  <li key={habit.id} className={ROW_CLASS}>
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {habit.isCheckedIn ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                        {habit.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        <Flame className="h-3 w-3" />
                        {habit.currentStreak}
                        {streakUnit}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          habit.isCheckedIn
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {badgeText}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : activeTab === "expenses" ? (
          <CalendarModalExpensesTab
            expenses={dayExpenses}
            categories={dayCategories}
            totalIncome={daySummary.totalIncome}
            totalExpense={daySummary.totalExpense}
            balance={daySummary.balance}
          />
        ) : dayNotes.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
            No notes for this day.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {dayNotes.map((note) => {
              const folder = note.folderId ? folderMap.get(note.folderId) : null;
              return (
                <li
                  key={note.id}
                  className="w-full flex flex-col gap-1 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <FileText className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                        {note.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {folder && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-[9px] font-semibold text-zinc-600 dark:text-zinc-300">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: folder.color || "#6366f1" }}
                          />
                          {folder.name}
                        </span>
                      )}
                      {note.isPinned && <Pin className="h-3 w-3 text-amber-500" />}
                    </div>
                  </div>
                  {note.content && (
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 pl-5">
                      {note.content}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
