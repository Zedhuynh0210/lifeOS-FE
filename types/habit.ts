import type { PaginationMeta } from "@/components/ui/pagination";
import type { ApiCalendarHabit, CalendarHabitItem } from "@/types/calendar";

export type HabitFrequency = "DAILY" | "WEEKLY";
export type HabitStreakUnit = "days" | "weeks";

export type {
  GetHabitDashboardResponse,
  GetHabitStatisticsResponse,
  HabitCurrentPeriodProgress,
  HabitDashboardDailyProgress,
  HabitDashboardData,
  HabitDashboardGroupProgress,
  HabitDashboardRecentLog,
  HabitDashboardStreaks,
  HabitDashboardStreakSlice,
  HabitDashboardWeeklyItem,
  HabitOverviewStats,
  HabitStatistics,
  HabitStatisticsWindow,
  HabitWeeklyPoint,
} from "@/types/habit-analytics";

export type HabitIconKey =
  | "flame"
  | "droplets"
  | "book"
  | "dumbbell"
  | "brain"
  | "code"
  | "moon"
  | "sun"
  | "heart"
  | "footprints"
  | "sparkles"
  | "coffee";

export type HabitFrequencyFilter = "all" | "DAILY" | "WEEKLY" | "paused";
export type HabitStatusFilter = "all" | "pending" | "completed";
export type HabitsDisplayMode = "grid" | "list";
export type HabitDateMode = "today" | "past" | "future";

export interface HabitItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  frequency: HabitFrequency;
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
  checkedDates: string[];
  checkedInAt?: string | null;
  createdAt?: string;
}

export interface HabitFormPayload {
  name: string;
  description: string;
  iconFile?: File | null;
  color: string;
  frequency: HabitFrequency;
  targetCount: number;
  isActive: boolean;
}

export interface CreateHabitPayload {
  name: string;
  description?: string;
  iconFile: File;
  color: string;
  frequency: HabitFrequency;
  targetCount: number;
}

export interface UpdateHabitPayload {
  name?: string;
  description?: string;
  iconFile?: File | null;
  color?: string;
  frequency?: HabitFrequency;
  targetCount?: number;
  isActive?: boolean;
}

export interface ApiHabitLog {
  _id?: string;
  id?: string;
  userId?: string;
  habitId?: string | { _id?: string; id?: string };
  checkinDate?: string;
  completedAt?: string;
  date?: string;
  checkedInAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface HabitLogItem {
  id: string;
  userId: string;
  habitId: string;
  checkinDate: string;
  dateKey: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetHabitLogsParams {
  habitId?: string;
  startDate?: string;
  endDate?: string;
}

export interface GetHabitLogsResponse {
  success?: boolean;
  message?: string;
  data?: ApiHabitLog[];
}

export interface CheckInHabitPayload {
  date?: string;
}

export interface GetHabitsParams {
  page?: number;
  limit?: number;
  status?: string;
  frequency?: HabitFrequency;
  isActive?: boolean;
  search?: string;
}

export interface GetHabitsResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarHabit[];
  pagination?: Partial<PaginationMeta>;
}

export interface PaginatedHabitsResult {
  items: CalendarHabitItem[];
  pagination: PaginationMeta;
}

export interface HabitCheckInProgress {
  count: number;
  targetCount: number;
  isCompleted: boolean;
}

export interface CheckInHabitResult {
  habitId: string;
  currentStreak?: number;
  longestStreak?: number;
  checkinLogId?: string | null;
  checkedInAt?: string | null;
  progress?: HabitCheckInProgress;
  message?: string;
}

export const HABIT_COLOR_PALETTE = [
  { name: "Amber", hex: "#f59e0b" },
  { name: "Indigo", hex: "#6366f1" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Sky", hex: "#0ea5e9" },
  { name: "Rose", hex: "#f43f5e" },
  { name: "Violet", hex: "#8b5cf6" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "Orange", hex: "#f97316" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Cyan", hex: "#06b6d4" },
] as const;

export const HABIT_ICON_OPTIONS: Array<{ key: HabitIconKey; label: string }> = [
  { key: "flame", label: "Focus" },
  { key: "droplets", label: "Hydrate" },
  { key: "book", label: "Read" },
  { key: "dumbbell", label: "Workout" },
  { key: "brain", label: "Mindset" },
  { key: "code", label: "Coding" },
  { key: "moon", label: "Sleep" },
  { key: "sun", label: "Morning" },
  { key: "heart", label: "Health" },
  { key: "footprints", label: "Walk" },
  { key: "sparkles", label: "Journal" },
  { key: "coffee", label: "Routine" },
];
