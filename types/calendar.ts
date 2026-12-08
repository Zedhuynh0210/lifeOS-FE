import type { ApiTask, KanbanTask } from "@/types/task";

export interface CalendarDayTasksSummary {
  total: number;
  todo: number;
  inProgress: number;
  inReview: number;
  done: number;
  overdue: number;
}

export interface CalendarDayHabitsSummary {
  completed: number;
  totalDaily: number;
}

export interface CalendarDayNotesSummary {
  total: number;
}

export interface CalendarDaySummary {
  tasks: CalendarDayTasksSummary;
  habits: CalendarDayHabitsSummary;
  notes: CalendarDayNotesSummary;
}

export interface UnifiedCalendarCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  summary: CalendarDaySummary | null;
}

export interface CalendarMonthData {
  month: number;
  year: number;
  noDeadlineTasksCount: number;
  activeHabitsCount: number;
  activeDailyHabitsCount: number;
  totalNoteFolders: number;
  days: Record<string, CalendarDaySummary>;
}

export interface CalendarMonthResponse {
  success?: boolean;
  data?: Partial<CalendarMonthData>;
  message?: string;
}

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
  checkinLogId?: string | null;
  checkedInAt?: string | null;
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
}

export interface CalendarDaySummaryCounts {
  tasksCount: number;
  habitsTotal: number;
  habitsCompleted: number;
  notesCount: number;
}

export interface ApiCalendarDayData {
  date?: string;
  summary?: Partial<CalendarDaySummaryCounts>;
  tasks?: ApiTask[];
  habits?: ApiCalendarHabit[];
  notes?: ApiCalendarNote[];
  noteFolders?: ApiCalendarNoteFolder[];
}

export interface CalendarDayData {
  date: string;
  summary: CalendarDaySummaryCounts;
  tasks: KanbanTask[];
  habits: CalendarHabitItem[];
  notes: CalendarNoteItem[];
  noteFolders: CalendarNoteFolder[];
}

export interface CalendarDayResponse {
  success?: boolean;
  data?: ApiCalendarDayData;
  message?: string;
}
