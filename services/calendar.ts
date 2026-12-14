import apiClient from "@/lib/axios";
import { mapApiTaskToKanban } from "@/services/task";
import type {
  ApiCalendarDayData,
  ApiCalendarExpense,
  ApiCalendarExpenseCategory,
  ApiCalendarHabit,
  ApiCalendarMonthData,
  ApiCalendarNote,
  ApiCalendarNoteFolder,
  CalendarDayData,
  CalendarDayResponse,
  CalendarExpenseCategory,
  CalendarExpenseItem,
  CalendarHabitItem,
  CalendarMonthData,
  CalendarMonthResponse,
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";

function mapCalendarHabit(h: ApiCalendarHabit): CalendarHabitItem {
  const frequency = (h.frequency || "DAILY").toUpperCase();
  const targetCount = Math.max(1, Number(h.targetCount) || 1);
  const isWeeklyCompleted = Boolean(h.isWeeklyCompleted);
  const isCheckedInToday =
    typeof h.isCheckedInToday === "boolean"
      ? h.isCheckedInToday
      : Boolean(h.isCheckedIn && !isWeeklyCompleted);
  const isCheckedIn =
    frequency === "WEEKLY"
      ? Boolean(h.isCheckedIn || isWeeklyCompleted || isCheckedInToday)
      : Boolean(h.isCheckedIn);
  const checkinCount =
    typeof h.checkinCount === "number"
      ? Math.max(0, h.checkinCount)
      : isCheckedIn
        ? targetCount
        : 0;

  return {
    id: h._id,
    userId: h.userId,
    name: h.name,
    description: h.description || undefined,
    icon: h.icon || undefined,
    color: h.color || undefined,
    frequency,
    targetCount,
    currentStreak: Number(h.currentStreak) || 0,
    longestStreak: Number(h.longestStreak) || 0,
    isActive: h.isActive !== false,
    status: (h.status || "ACTIVE").toUpperCase(),
    isCheckedIn,
    isCheckedInToday,
    isWeeklyCompleted,
    checkinCount,
    checkinLogId: h.checkinLogId ?? null,
    checkedInAt: h.checkedInAt ?? null,
    createdAt: h.createdAt,
    updatedAt: h.updatedAt,
  };
}

function mapCalendarNote(n: ApiCalendarNote): CalendarNoteItem {
  return {
    id: n._id,
    userId: n.userId,
    title: n.title,
    content: n.content || "",
    folderId: n.folderId ?? null,
    date: n.date,
    tags: Array.isArray(n.tags) ? n.tags.filter(Boolean) : [],
    attachments: Array.isArray(n.attachments) ? n.attachments : [],
    isPinned: Boolean(n.isPinned),
    isArchived: Boolean(n.isArchived),
    status: (n.status || "ACTIVE").toUpperCase(),
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
  };
}

function mapCalendarNoteFolder(f: ApiCalendarNoteFolder): CalendarNoteFolder {
  return {
    id: f._id,
    name: f.name,
    color: f.color || undefined,
    status: (f.status || "ACTIVE").toUpperCase(),
    deletedAt: f.deletedAt ?? null,
    createdAt: f.createdAt,
  };
}

function mapCalendarExpense(e: ApiCalendarExpense): CalendarExpenseItem {
  return {
    id: e._id,
    userId: e.userId,
    amount: Number(e.amount) || 0,
    type: (e.type || "EXPENSE").toUpperCase(),
    categoryId: e.categoryId ?? null,
    note: e.note || "",
    paymentMethod: e.paymentMethod || undefined,
    transactionDate: e.transactionDate,
    status: (e.status || "ACTIVE").toUpperCase(),
    createdAt: e.createdAt,
  };
}

function mapCalendarExpenseCategory(
  c: ApiCalendarExpenseCategory
): CalendarExpenseCategory {
  return {
    id: c._id,
    name: c.name,
    icon: c.icon || undefined,
    color: c.color || undefined,
    type: (c.type || "EXPENSE").toUpperCase(),
    status: (c.status || "ACTIVE").toUpperCase(),
  };
}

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
          .filter(
            (c) =>
              (c.status || "").toUpperCase() !== "DELETED" && !c.deletedAt
          )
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
