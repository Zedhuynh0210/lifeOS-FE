import apiClient from "@/lib/axios";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import {
  ALLOWED_HABIT_ICON_TYPES,
  MAX_HABIT_ICON_BYTES,
  extractHabitResponse,
  mapApiHabit,
  validateHabitIconFile,
  type RawCheckInResponse,
  type RawHabitMutationResponse,
} from "@/services/habit-mappers";
import type { ApiCalendarHabit, CalendarHabitItem } from "@/types/calendar";
import type {
  ApiHabitLog,
  CheckInHabitResult,
  CreateHabitPayload,
  GetHabitsParams,
  GetHabitsResponse,
  HabitCheckInProgress,
  PaginatedHabitsResult,
  UpdateHabitPayload,
} from "@/types/habit";

export { ALLOWED_HABIT_ICON_TYPES, MAX_HABIT_ICON_BYTES };

export const habitService = {
  async getHabits(params?: GetHabitsParams): Promise<PaginatedHabitsResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const queryParams: Record<string, string | number | boolean> = {
      page,
      limit,
    };

    if (params?.status) queryParams.status = params.status;
    if (params?.frequency) queryParams.frequency = params.frequency;
    if (typeof params?.isActive === "boolean") {
      queryParams.isActive = params.isActive;
    }
    if (params?.search?.trim()) {
      queryParams.search = params.search.trim();
    }

    const response = await apiClient.get<
      GetHabitsResponse | ApiCalendarHabit[]
    >("habits", { params: queryParams });
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch habits");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const items = rawList
      .filter((h) => {
        const status = (h?.status || "ACTIVE").toUpperCase();
        return (
          Boolean(h?._id) &&
          status !== "DELETED" &&
          status !== "PURGED" &&
          !h.deletedAt
        );
      })
      .map(mapApiHabit);

    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async createHabit(
    payload: CreateHabitPayload
  ): Promise<CalendarHabitItem | null> {
    validateHabitIconFile(payload.iconFile);

    const formData = new FormData();
    formData.append("name", payload.name.trim());
    if (payload.description?.trim()) {
      formData.append("description", payload.description.trim());
    }
    formData.append("icon", payload.iconFile);
    formData.append("color", payload.color || "#6366f1");
    formData.append("frequency", payload.frequency || "DAILY");
    formData.append("targetCount", String(Math.max(1, payload.targetCount || 1)));

    const response = await apiClient.post<
      RawHabitMutationResponse | ApiCalendarHabit
    >("habits", formData);

    return extractHabitResponse(response.data, "Failed to create habit");
  },

  async updateHabit(
    id: string,
    payload: UpdateHabitPayload
  ): Promise<CalendarHabitItem | null> {
    if (payload.iconFile) {
      validateHabitIconFile(payload.iconFile);
    }

    const formData = new FormData();
    if (payload.name !== undefined) {
      formData.append("name", payload.name.trim());
    }
    if (payload.description !== undefined) {
      formData.append("description", payload.description.trim());
    }
    if (payload.iconFile) {
      formData.append("icon", payload.iconFile);
    }
    if (payload.color !== undefined) {
      formData.append("color", payload.color);
    }
    if (payload.frequency !== undefined) {
      formData.append("frequency", payload.frequency);
    }
    if (payload.targetCount !== undefined) {
      formData.append(
        "targetCount",
        String(Math.max(1, payload.targetCount || 1))
      );
    }
    if (typeof payload.isActive === "boolean") {
      formData.append("isActive", String(payload.isActive));
    }

    const response = await apiClient.put<
      RawHabitMutationResponse | ApiCalendarHabit
    >(`habits/${encodeURIComponent(id)}`, formData);

    return extractHabitResponse(response.data, "Failed to update habit");
  },

  async checkInHabit(
    id: string,
    date?: string
  ): Promise<CheckInHabitResult> {
    const body = date ? { date } : {};
    const response = await apiClient.post<RawCheckInResponse>(
      `habits/${encodeURIComponent(id)}/checkin`,
      body
    );
    const resData = response.data;

    if (
      resData &&
      typeof resData === "object" &&
      "success" in resData &&
      resData.success === false
    ) {
      throw new Error(resData.message || "Failed to check in habit");
    }

    const rawData = resData?.data;
    const habitObj: Partial<ApiCalendarHabit> | undefined =
      rawData && typeof rawData === "object" && "habit" in rawData
        ? rawData.habit
        : (rawData as ApiCalendarHabit | undefined);

    const logObj: ApiHabitLog | undefined =
      resData?.log ??
      (rawData && typeof rawData === "object" && "log" in rawData
        ? rawData.log
        : undefined);

    const rawProgress: Partial<HabitCheckInProgress> | undefined =
      resData?.progress ??
      (rawData && typeof rawData === "object" && "progress" in rawData
        ? rawData.progress
        : undefined);

    const progress: HabitCheckInProgress | undefined = rawProgress
      ? {
          count: Math.max(0, Number(rawProgress.count) || 0),
          targetCount: Math.max(
            1,
            Number(rawProgress.targetCount ?? habitObj?.targetCount) || 1
          ),
          isCompleted: Boolean(rawProgress.isCompleted),
        }
      : undefined;

    const currentStreak =
      typeof habitObj?.currentStreak === "number"
        ? Math.max(0, habitObj.currentStreak)
        : undefined;
    const longestStreak =
      typeof habitObj?.longestStreak === "number"
        ? Math.max(0, habitObj.longestStreak)
        : undefined;

    return {
      habitId: habitObj?._id || id,
      currentStreak,
      longestStreak,
      checkinLogId: logObj?._id ?? logObj?.id ?? habitObj?.checkinLogId ?? null,
      checkedInAt:
        logObj?.checkedInAt ??
        logObj?.createdAt ??
        habitObj?.checkedInAt ??
        new Date().toISOString(),
      progress,
      message: resData?.message,
    };
  },

  async getDeletedHabits(
    page = 1,
    limit = DEFAULT_PAGE_LIMIT
  ): Promise<PaginatedHabitsResult> {
    const response = await apiClient.get<
      GetHabitsResponse | ApiCalendarHabit[]
    >("habits", { params: { status: "DELETED", page, limit } });
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch deleted habits");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const items = rawList
      .filter((h) => {
        const status = (h?.status || "").toUpperCase();
        return (
          Boolean(h?._id) &&
          status !== "PURGED" &&
          (status === "DELETED" || Boolean(h.deletedAt))
        );
      })
      .map(mapApiHabit);

    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async deleteHabit(id: string): Promise<CalendarHabitItem | null> {
    const response = await apiClient.delete<
      RawHabitMutationResponse | ApiCalendarHabit
    >(`habits/${encodeURIComponent(id)}`);
    return extractHabitResponse(response.data, "Failed to delete habit");
  },

  async restoreHabit(id: string): Promise<CalendarHabitItem | null> {
    const response = await apiClient.patch<
      RawHabitMutationResponse | ApiCalendarHabit
    >(`habits/${encodeURIComponent(id)}/restore`);
    return extractHabitResponse(response.data, "Failed to restore habit");
  },

  async purgeHabit(id: string): Promise<void> {
    const response = await apiClient.delete<RawHabitMutationResponse>(
      `habits/${encodeURIComponent(id)}/purge`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(resData.message || "Failed to permanently delete habit");
    }
  },
};
