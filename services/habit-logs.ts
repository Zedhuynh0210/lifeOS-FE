import apiClient from "@/lib/axios";
import { toVnDateInputValue } from "@/lib/date";
import {
  normalizeHabitDashboard,
  normalizeHabitStatistics,
} from "@/services/habit-dashboard-mappers";
import type {
  ApiHabitLog,
  GetHabitDashboardResponse,
  GetHabitLogsParams,
  GetHabitLogsResponse,
  GetHabitStatisticsResponse,
  HabitDashboardData,
  HabitFrequency,
  HabitLogItem,
  HabitStatistics,
} from "@/types/habit";

function extractHabitId(
  rawHabitId?: string | { _id?: string; id?: string }
): string {
  if (!rawHabitId) return "";
  if (typeof rawHabitId === "string") return rawHabitId;
  return rawHabitId._id || rawHabitId.id || "";
}

export function mapApiHabitLog(raw: ApiHabitLog): HabitLogItem | null {
  const id = raw._id || raw.id || "";
  const habitId = extractHabitId(raw.habitId);
  const checkinDate =
    raw.checkinDate || raw.date || raw.completedAt || raw.createdAt || "";
  const dateKey = toVnDateInputValue(checkinDate);

  if (!id || !habitId || !dateKey) return null;

  return {
    id,
    userId: raw.userId || "",
    habitId,
    checkinDate,
    dateKey,
    completedAt: raw.completedAt || raw.checkedInAt || raw.createdAt,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export function groupHabitLogsByHabitAndDate(
  logs: HabitLogItem[]
): Record<string, Record<string, number>> {
  const grouped: Record<string, Record<string, number>> = {};

  logs.forEach((log) => {
    if (!grouped[log.habitId]) {
      grouped[log.habitId] = {};
    }
    grouped[log.habitId][log.dateKey] =
      (grouped[log.habitId][log.dateKey] ?? 0) + 1;
  });

  return grouped;
}

export function getCompletedDateKeysForHabit(
  countsByDate: Record<string, number> | undefined,
  frequency: HabitFrequency,
  targetCount: number
): string[] {
  if (!countsByDate) return [];
  const required =
    frequency === "DAILY" ? Math.max(1, Number(targetCount) || 1) : 1;

  return Object.entries(countsByDate)
    .filter(([, count]) => count >= required)
    .map(([dateKey]) => dateKey)
    .sort();
}

export const habitLogService = {
  async getHabitLogs(params?: GetHabitLogsParams): Promise<HabitLogItem[]> {
    const queryParams: Record<string, string> = {};
    if (params?.habitId) queryParams.habitId = params.habitId;
    if (params?.startDate) queryParams.startDate = params.startDate;
    if (params?.endDate) queryParams.endDate = params.endDate;

    const response = await apiClient.get<GetHabitLogsResponse | ApiHabitLog[]>(
      "habit-logs",
      { params: queryParams }
    );
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch habit logs");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    return rawList
      .map(mapApiHabitLog)
      .filter((item): item is HabitLogItem => item !== null)
      .sort((a, b) => {
        const timeA = Date.parse(a.completedAt || a.checkinDate) || 0;
        const timeB = Date.parse(b.completedAt || b.checkinDate) || 0;
        return timeB - timeA;
      });
  },

  async getHabitStatistics(id: string): Promise<HabitStatistics> {
    const response = await apiClient.get<GetHabitStatisticsResponse>(
      `habits/${encodeURIComponent(id)}/statistics`
    );
    const payload = response.data;

    if (payload && typeof payload === "object" && payload.success === false) {
      throw new Error(payload.message || "Failed to fetch habit statistics");
    }

    return normalizeHabitStatistics(id, payload);
  },

  async getHabitDashboard(): Promise<HabitDashboardData> {
    const response =
      await apiClient.get<GetHabitDashboardResponse>("habits/dashboard");
    const payload = response.data;

    if (payload && typeof payload === "object" && payload.success === false) {
      throw new Error(payload.message || "Failed to fetch habits dashboard");
    }

    return normalizeHabitDashboard(payload);
  },
};
