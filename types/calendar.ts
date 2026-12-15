import type { ApiTask, KanbanTask } from "@/types/task";

export interface ApiCalendarHabit {
  _id: string;
  userId?: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: string;
  targetCount?: number;
  currentStreak?: number;
  longestStreak?: number;
  isActive?: boolean;
  status?: string;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  isCheckedIn?: boolean;
  isCheckedInToday?: boolean;
  isWeeklyCompleted?: boolean;
  checkinCount?: number;
  checkinLogId?: string | null;
  checkedInAt?: string | null;
}

export interface CalendarHabitItem {
  id: string;
  userId?: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency: string;
  targetCount: number;
  currentStreak: number;
  longestStreak: number;
  isActive: boolean;
  status: string;
  isCheckedIn: boolean;
  isCheckedInToday: boolean;
  isWeeklyCompleted: boolean;
  checkinCount: number;
  checkinLogId?: string | null;
  checkedInAt?: string | null;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CalendarNoteAttachment {
  fileName: string;
  fileUrl: string;
  fileType?: string;
}

export interface ApiCalendarNote {
  _id: string;
  userId?: string;
  title: string;
  content?: string;
  folderId?: string | null;
  date?: string;
  tags?: string[];
  attachments?: CalendarNoteAttachment[];
  isPinned?: boolean;
  isArchived?: boolean;
  status?: string;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CalendarNoteItem {
  id: string;
  userId?: string;
  title: string;
  content: string;
  folderId?: string | null;
  date?: string;
  tags: string[];
  attachments: CalendarNoteAttachment[];
  isPinned: boolean;
  isArchived: boolean;
  status: string;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiCalendarNoteFolder {
  _id: string;
  userId?: string;
  name: string;
  color?: string;
  status?: string;
  deletedAt?: string | null;
  createdAt?: string;
}

export interface CalendarNoteFolder {
  id: string;
  name: string;
  color?: string;
  status: string;
  deletedAt?: string | null;
  createdAt?: string;
}

export type CalendarExpenseType = "INCOME" | "EXPENSE" | string;

export interface PopulatedExpenseCategory {
  _id: string;
  name?: string;
  icon?: string;
  color?: string;
  type?: CalendarExpenseType;
}

export interface ApiCalendarExpense {
  _id: string;
  userId?: string;
  amount?: number;
  type?: CalendarExpenseType;
  categoryId?: string | PopulatedExpenseCategory | null;
  note?: string;
  paymentMethod?: string;
  transactionDate?: string;
  status?: string;
  deletedAt?: string | null;
  createdAt?: string;
}

export interface CalendarExpenseItem {
  id: string;
  userId?: string;
  amount: number;
  type: CalendarExpenseType;
  categoryId: string | null;
  category?: {
    id: string;
    name: string;
    icon?: string;
    color?: string;
    type: CalendarExpenseType;
  } | null;
  note: string;
  paymentMethod?: string;
  transactionDate?: string;
  status: string;
  deletedAt?: string | null;
  createdAt?: string;
}

export interface ApiCalendarExpenseCategory {
  _id: string;
  userId?: string;
  name: string;
  icon?: string;
  color?: string;
  type?: CalendarExpenseType;
  status?: string;
  deletedAt?: string | null;
  purgedAt?: string | null;
  createdAt?: string;
}

export interface CalendarExpenseCategory {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  type: CalendarExpenseType;
  status: string;
  createdAt?: string;
}

export interface CalendarDaySummaryCounts {
  tasksCount: number;
  habitsTotal: number;
  habitsCompleted: number;
  notesCount: number;
  expensesCount: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface ApiCalendarDayData {
  date?: string;
  summary?: Partial<CalendarDaySummaryCounts>;
  tasks?: ApiTask[];
  habits?: ApiCalendarHabit[];
  notes?: ApiCalendarNote[];
  noteFolders?: ApiCalendarNoteFolder[];
  expenses?: ApiCalendarExpense[];
  categories?: ApiCalendarExpenseCategory[];
}

export interface CalendarDayData {
  date: string;
  summary: CalendarDaySummaryCounts;
  tasks: KanbanTask[];
  habits: CalendarHabitItem[];
  notes: CalendarNoteItem[];
  noteFolders: CalendarNoteFolder[];
  expenses: CalendarExpenseItem[];
  categories: CalendarExpenseCategory[];
}

export interface CalendarDayResponse {
  success?: boolean;
  data?: ApiCalendarDayData;
  message?: string;
}

export interface CalendarDayHabitsStat {
  completed: number;
  total: number;
  totalDaily: number;
}

export interface CalendarDayExpensesStat {
  count: number;
  totalIncome: number;
  totalExpense: number;
}

export interface ApiCalendarMonthDayEntry {
  habits?: Partial<CalendarDayHabitsStat>;
  expenses?: Partial<CalendarDayExpensesStat>;
}

export interface ApiCalendarMonthData {
  month?: number;
  year?: number;
  noDeadlineTasksCount?: number;
  activeHabitsCount?: number;
  activeDailyHabitsCount?: number;
  totalNoteFolders?: number;
  days?: Record<string, ApiCalendarMonthDayEntry>;
}

export interface CalendarMonthData {
  month: number;
  year: number;
  noDeadlineTasksCount: number;
  activeHabitsCount: number;
  activeDailyHabitsCount: number;
  totalNoteFolders: number;
  days: Record<
    string,
    {
      habits: CalendarDayHabitsStat;
      expenses: CalendarDayExpensesStat;
    }
  >;
}

export interface CalendarMonthResponse {
  success?: boolean;
  data?: ApiCalendarMonthData;
  message?: string;
}
