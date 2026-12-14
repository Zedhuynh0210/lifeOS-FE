import type { ApiCalendarHabit, CalendarHabitItem } from "@/types/calendar";
import type { ApiHabitLog, HabitCheckInProgress } from "@/types/habit";

export const ALLOWED_HABIT_ICON_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const MAX_HABIT_ICON_BYTES = 5 * 1024 * 1024; // 5MB

export interface RawHabitMutationResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarHabit;
}

export interface RawCheckInResponse {
  success?: boolean;
  message?: string;
  data?:
    | ApiCalendarHabit
    | {
        habit?: ApiCalendarHabit;
        log?: ApiHabitLog;
        progress?: Partial<HabitCheckInProgress>;
      };
  log?: ApiHabitLog;
  progress?: Partial<HabitCheckInProgress>;
}

export function mapApiHabit(h: ApiCalendarHabit): CalendarHabitItem {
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
    currentStreak: Math.max(0, Number(h.currentStreak) || 0),
    longestStreak: Math.max(0, Number(h.longestStreak) || 0),
    isActive: h.isActive !== false,
    status: (h.status || "ACTIVE").toUpperCase(),
    isCheckedIn,
    isCheckedInToday,
    isWeeklyCompleted,
    checkinCount,
    checkinLogId: h.checkinLogId ?? null,
    checkedInAt: h.checkedInAt ?? null,
    deletedAt: h.deletedAt ?? null,
    createdAt: h.createdAt,
    updatedAt: h.updatedAt,
  };
}

export function extractHabitResponse(
  resData: RawHabitMutationResponse | ApiCalendarHabit,
  fallbackError: string
): CalendarHabitItem | null {
  if (resData && typeof resData === "object" && "success" in resData) {
    if (resData.success === false) {
      throw new Error(resData.message || fallbackError);
    }
    return resData.data?._id ? mapApiHabit(resData.data) : null;
  }
  if (resData && typeof resData === "object" && "_id" in resData) {
    return mapApiHabit(resData as ApiCalendarHabit);
  }
  return null;
}

export function validateHabitIconFile(file: File) {
  const mime = file.type.toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const validExt = ["jpeg", "jpg", "png", "webp"].includes(ext);
  const validMime = (ALLOWED_HABIT_ICON_TYPES as readonly string[]).includes(
    mime
  );
  if (!validMime && !validExt) {
    throw new Error("Icon must be a JPEG, JPG, PNG, or WEBP image.");
  }
  if (file.size > MAX_HABIT_ICON_BYTES) {
    throw new Error("Icon image must be 5MB or smaller.");
  }
}
