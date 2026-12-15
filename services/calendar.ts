import apiClient from "@/lib/axios";
import {
  mapCalendarExpense,
  mapCalendarExpenseCategory,
  mapCalendarHabit,
  mapCalendarNote,
  mapCalendarNoteFolder,
} from "@/services/calendar-mappers";
import { mapApiTaskToKanban } from "@/services/task";
import type {
  ApiCalendarDayData,
  ApiCalendarMonthData,
  CalendarDayData,
  CalendarDayResponse,
  CalendarMonthData,
  CalendarMonthResponse,
} from "@/types/calendar";

export const calendarService = {
  async getCalendarMonth(
    month: number,
    year: number
  ): Promise<CalendarMonthData> {
    const response = await apiClient.get<
      CalendarMonthResponse | ApiCalendarMonthData
    >("calendar", {
      params: { month, year },
    });
    const resData = response.data;

    let raw: ApiCalendarMonthData = {};
    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to load monthly calendar");
      }
      raw = resData.data ?? {};
    } else if (resData && typeof resData === "object") {
      raw = resData as ApiCalendarMonthData;
    }

    const days: CalendarMonthData["days"] = {};
    if (raw.days && typeof raw.days === "object") {
      Object.entries(raw.days).forEach(([dateKey, entry]) => {
        const total = Math.max(
          0,
          Number(entry?.habits?.total ?? entry?.habits?.totalDaily) || 0
        );
        days[dateKey] = {
          habits: {
            completed: Math.max(0, Number(entry?.habits?.completed) || 0),
            total,
            totalDaily: total,
          },
          expenses: {
            count: Math.max(0, Number(entry?.expenses?.count) || 0),
            totalIncome: Math.max(0, Number(entry?.expenses?.totalIncome) || 0),
            totalExpense: Math.max(
              0,
              Number(entry?.expenses?.totalExpense) || 0
            ),
          },
        };
      });
    }

    return {
      month: Number(raw.month) || month,
      year: Number(raw.year) || year,
      noDeadlineTasksCount: Number(raw.noDeadlineTasksCount) || 0,
      activeHabitsCount: Number(raw.activeHabitsCount) || 0,
      activeDailyHabitsCount: Number(raw.activeDailyHabitsCount) || 0,
      totalNoteFolders: Number(raw.totalNoteFolders) || 0,
      days,
    };
  },

  async getCalendarDay(date: string): Promise<CalendarDayData> {
    const response = await apiClient.get<
      CalendarDayResponse | ApiCalendarDayData
    >("calendar/day", {
      params: { date },
    });
    const resData = response.data;

    let raw: ApiCalendarDayData = {};
    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to load day details");
      }
      raw = resData.data ?? {};
    } else if (resData && typeof resData === "object") {
      raw = resData as ApiCalendarDayData;
    }

    const tasks = Array.isArray(raw.tasks)
      ? raw.tasks
          .filter(
            (t) =>
              (t.status || "").toUpperCase() !== "DELETED" && !t.deletedAt
          )
          .map(mapApiTaskToKanban)
      : [];

    const habits = Array.isArray(raw.habits)
      ? raw.habits
          .filter((h) => {
            const status = (h.status || "").toUpperCase();
            return (
              status !== "DELETED" && status !== "PURGED" && !h.deletedAt
            );
          })
          .map(mapCalendarHabit)
      : [];

    const notes = Array.isArray(raw.notes)
      ? raw.notes
          .filter(
            (n) =>
              (n.status || "").toUpperCase() !== "DELETED" && !n.deletedAt
          )
          .map(mapCalendarNote)
      : [];

    const noteFolders = Array.isArray(raw.noteFolders)
      ? raw.noteFolders
          .filter(
            (f) =>
              (f.status || "").toUpperCase() !== "DELETED" && !f.deletedAt
          )
          .map(mapCalendarNoteFolder)
      : [];

    const expenses = Array.isArray(raw.expenses)
      ? raw.expenses
          .filter(
            (e) =>
              (e.status || "").toUpperCase() !== "DELETED" && !e.deletedAt
          )
          .map(mapCalendarExpense)
      : [];

    const categories = Array.isArray(raw.categories)
      ? raw.categories
          .filter((c) => {
            const status = (c.status || "").toUpperCase();
            return (
              status !== "DELETED" &&
              status !== "PURGED" &&
              !c.deletedAt &&
              !c.purgedAt
            );
          })
          .map(mapCalendarExpenseCategory)
      : [];

    const computedIncome = expenses
      .filter((e) => e.type === "INCOME")
      .reduce((sum, e) => sum + e.amount, 0);
    const computedExpense = expenses
      .filter((e) => e.type !== "INCOME")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalIncome =
      typeof raw.summary?.totalIncome === "number"
        ? raw.summary.totalIncome
        : computedIncome;
    const totalExpense =
      typeof raw.summary?.totalExpense === "number"
        ? raw.summary.totalExpense
        : computedExpense;
    const balance =
      typeof raw.summary?.balance === "number"
        ? raw.summary.balance
        : totalIncome - totalExpense;

    return {
      date: raw.date || date,
      summary: {
        tasksCount: Number(raw.summary?.tasksCount) || tasks.length,
        habitsTotal: Number(raw.summary?.habitsTotal) || habits.length,
        habitsCompleted:
          Number(raw.summary?.habitsCompleted) ||
          habits.filter((h) => h.isCheckedIn).length,
        notesCount: Number(raw.summary?.notesCount) || notes.length,
        expensesCount: Number(raw.summary?.expensesCount) || expenses.length,
        totalIncome,
        totalExpense,
        balance,
      },
      tasks,
      habits,
      notes,
      noteFolders,
      expenses,
      categories,
    };
  },
};
