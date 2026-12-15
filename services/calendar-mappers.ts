import type {
  ApiCalendarExpense,
  ApiCalendarExpenseCategory,
  ApiCalendarHabit,
  ApiCalendarNote,
  ApiCalendarNoteFolder,
  CalendarExpenseCategory,
  CalendarExpenseItem,
  CalendarHabitItem,
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";

export function mapCalendarHabit(h: ApiCalendarHabit): CalendarHabitItem {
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

export function mapCalendarNote(n: ApiCalendarNote): CalendarNoteItem {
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

export function mapCalendarNoteFolder(
  f: ApiCalendarNoteFolder
): CalendarNoteFolder {
  return {
    id: f._id,
    name: f.name,
    color: f.color || undefined,
    status: (f.status || "ACTIVE").toUpperCase(),
    deletedAt: f.deletedAt ?? null,
    createdAt: f.createdAt,
  };
}

export function mapCalendarExpense(e: ApiCalendarExpense): CalendarExpenseItem {
  const rawCat = e.categoryId;
  const isPopulated = Boolean(
    rawCat && typeof rawCat === "object" && "_id" in rawCat
  );
  const categoryId = isPopulated
    ? (rawCat as { _id: string })._id
    : typeof rawCat === "string" && rawCat.trim()
      ? rawCat
      : null;

  const populatedCategory =
    isPopulated && rawCat && typeof rawCat === "object"
      ? {
          id: rawCat._id,
          name: rawCat.name || "Category",
          icon: rawCat.icon || undefined,
          color: rawCat.color || undefined,
          type: (rawCat.type || e.type || "EXPENSE").toUpperCase(),
        }
      : null;

  return {
    id: e._id,
    userId: e.userId,
    amount: Number(e.amount) || 0,
    type: (e.type || "EXPENSE").toUpperCase(),
    categoryId,
    category: populatedCategory,
    note: e.note || "",
    paymentMethod: e.paymentMethod || undefined,
    transactionDate: e.transactionDate,
    status: (e.status || "ACTIVE").toUpperCase(),
    deletedAt: e.deletedAt ?? null,
    createdAt: e.createdAt,
  };
}

export function mapCalendarExpenseCategory(
  c: ApiCalendarExpenseCategory
): CalendarExpenseCategory {
  return {
    id: c._id,
    name: c.name,
    icon: c.icon || undefined,
    color: c.color || undefined,
    type: (c.type || "EXPENSE").toUpperCase(),
    status: (c.status || "ACTIVE").toUpperCase(),
    createdAt: c.createdAt,
  };
}
