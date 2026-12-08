import apiClient from "@/lib/axios";
import { mapApiTaskToKanban } from "@/services/task";
import type {
  ApiCalendarDayData,
  ApiCalendarHabit,
  ApiCalendarNote,
  ApiCalendarNoteFolder,
  CalendarDayData,
  CalendarDayResponse,
  CalendarDaySummary,
  CalendarHabitItem,
  CalendarMonthData,
  CalendarMonthResponse,
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";

function normalizeDateKey(rawKey: string): string {
  const match = rawKey.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return rawKey.trim();
  const [, y, m, d] = match;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

function normalizeDaySummary(raw: Record<string, unknown>): CalendarDaySummary {
  const rawTasks = (raw.tasks ?? {}) as Record<string, unknown>;
  const rawHabits = (raw.habits ?? {}) as Record<string, unknown>;
  const rawNotes = (raw.notes ?? {}) as Record<string, unknown>;

  const todo = Number(rawTasks.todo) || 0;
  const inProgress = Number(rawTasks.inProgress) || 0;
  const inReview = Number(rawTasks.inReview) || 0;
  const done = Number(rawTasks.done ?? rawTasks.completed) || 0;
  const overdue = Number(rawTasks.overdue) || 0;
  const explicitTotal = Number(rawTasks.total ?? rawTasks.totalTasks) || 0;
  const total =
    explicitTotal > 0 ? explicitTotal : todo + inProgress + inReview + done;

  return {
    tasks: { total, todo, inProgress, inReview, done, overdue },
    habits: {
      completed: Number(rawHabits.completed) || 0,
      totalDaily: Number(rawHabits.totalDaily) || 0,
    },
    notes: {
      total: Number(rawNotes.total) || 0,
    },
  };
}

function mapCalendarHabit(h: ApiCalendarHabit): CalendarHabitItem {
  return {
    id: h._id,
    userId: h.userId,
    name: h.name,
    description: h.description || undefined,
    icon: h.icon || undefined,
    color: h.color || undefined,
    frequency: (h.frequency || "DAILY").toUpperCase(),
    targetCount: Number(h.targetCount) || 1,
    currentStreak: Number(h.currentStreak) || 0,
    longestStreak: Number(h.longestStreak) || 0,
    isActive: h.isActive !== false,
    status: (h.status || "ACTIVE").toUpperCase(),
    isCheckedIn: Boolean(h.isCheckedIn),
    checkinLogId: h.checkinLogId ?? null,
    checkedInAt: h.checkedInAt ?? null,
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
  };
}

export const calendarService = {
  async getCalendarMonth(
    month: number,
    year: number
  ): Promise<CalendarMonthData> {
    const response = await apiClient.get<
      CalendarMonthResponse | Partial<CalendarMonthData>
    >("calendar", {
      params: { month, year },
    });
    const resData = response.data;

    let raw: Partial<CalendarMonthData> = {};
    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to load calendar");
      }
      raw = resData.data ?? {};
    } else if (resData && typeof resData === "object") {
      raw = resData as Partial<CalendarMonthData>;
    }

    const days: Record<string, CalendarDaySummary> = {};
    if (raw.days && typeof raw.days === "object") {
      for (const [dateKey, entry] of Object.entries(raw.days)) {
        if (!entry || typeof entry !== "object") continue;
        days[normalizeDateKey(dateKey)] = normalizeDaySummary(
          entry as unknown as Record<string, unknown>
        );
      }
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
          .filter(
            (h) =>
              (h.status || "").toUpperCase() !== "DELETED" && !h.deletedAt
          )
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

    return {
      date: raw.date || date,
      summary: {
        tasksCount: Number(raw.summary?.tasksCount) || tasks.length,
        habitsTotal: Number(raw.summary?.habitsTotal) || habits.length,
        habitsCompleted:
          Number(raw.summary?.habitsCompleted) ||
          habits.filter((h) => h.isCheckedIn).length,
        notesCount: Number(raw.summary?.notesCount) || notes.length,
      },
      tasks,
      habits,
      notes,
      noteFolders,
    };
  },
};
