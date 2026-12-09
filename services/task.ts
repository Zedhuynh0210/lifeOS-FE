import apiClient from "@/lib/axios";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import {
  extractSingleTaskResponse,
  mapApiTaskToKanban,
  normalizeTaskPriority,
  normalizeTaskStatus,
  toApiTaskPriority,
  toApiTaskStatus,
  toIsoDeadline,
} from "@/services/task-mappers";
import { taskSubtaskService } from "@/services/task-subtask";
import type {
  ApiTask,
  ApiTaskDashboardData,
  CreateTaskPayload,
  CreateTaskResponse,
  DeleteTaskResponse,
  GetTasksParams,
  GetTasksResponse,
  KanbanTask,
  PaginatedTasksResult,
  RestoreTaskResponse,
  TaskAnalytics,
  TaskAnalyticsResponse,
  TaskDashboardData,
  TaskDashboardResponse,
  UpdateTaskPayload,
  UpdateTaskResponse,
  UpdateTaskStatusPayload,
  UpdateTaskStatusResponse,
} from "@/types/task";

export {
  mapApiTaskToKanban,
  normalizeTaskPriority,
  normalizeTaskStatus,
  toApiTaskPriority,
  toApiTaskStatus,
  toIsoDeadline,
};

export const taskService = {
  async getTaskAnalytics(): Promise<TaskAnalytics> {
    const response = await apiClient.get<
      TaskAnalyticsResponse | Partial<TaskAnalytics>
    >("tasks/analytics");
    const resData = response.data;

    let raw: Partial<TaskAnalytics> = {};
    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to load task analytics");
      }
      raw = resData.data ?? {};
    } else if (resData && typeof resData === "object") {
      raw = resData as Partial<TaskAnalytics>;
    }

    const completionRate = Math.min(
      100,
      Math.max(0, Number(raw.completionRate) || 0)
    );
    const completionRateDisplay =
      typeof raw.completionRateDisplay === "string" &&
      raw.completionRateDisplay.trim()
        ? raw.completionRateDisplay.trim()
        : `${Math.round(completionRate)}%`;

    return {
      totalTasks: Number(raw.totalTasks) || 0,
      todoCount: Number(raw.todoCount) || 0,
      inProgressCount: Number(raw.inProgressCount) || 0,
      inReviewCount: Number(raw.inReviewCount) || 0,
      completedCount: Number(raw.completedCount) || 0,
      completionRate,
      completionRateDisplay,
    };
  },

  async getTaskDashboard(): Promise<TaskDashboardData> {
    const response = await apiClient.get<
      TaskDashboardResponse | ApiTaskDashboardData
    >("tasks/dashboard");
    const resData = response.data;

    let raw: ApiTaskDashboardData = {};
    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to load task dashboard");
      }
      raw = resData.data ?? {};
    } else if (resData && typeof resData === "object") {
      raw = resData as ApiTaskDashboardData;
    }

    return {
      totalTasksCount: Number(raw.totalTasksCount) || 0,
      completionRate: Math.min(
        100,
        Math.max(0, Number(raw.completionRate) || 0)
      ),
      statusCounts: {
        todo: Number(raw.statusCounts?.todo) || 0,
        inProgress: Number(raw.statusCounts?.inProgress) || 0,
        inReview: Number(raw.statusCounts?.inReview) || 0,
        completed: Number(raw.statusCounts?.completed) || 0,
        overdue: Number(raw.statusCounts?.overdue) || 0,
      },
      priorityCounts: {
        ...(typeof raw.priorityCounts?.urgent === "number"
          ? { urgent: Number(raw.priorityCounts.urgent) || 0 }
          : {}),
        high: Number(raw.priorityCounts?.high) || 0,
        medium: Number(raw.priorityCounts?.medium) || 0,
        low: Number(raw.priorityCounts?.low) || 0,
      },
      upcomingTasks: Array.isArray(raw.upcomingTasks)
        ? raw.upcomingTasks.map((t, idx) => ({
            id: t.id || t._id || `upcoming-${idx}`,
            title: t.title,
            priority: normalizeTaskPriority(t.priority),
            status: normalizeTaskStatus(t.status),
            deadline: t.deadline ?? null,
          }))
        : [],
      recentTasks: Array.isArray(raw.recentTasks)
        ? raw.recentTasks.map((t, idx) => ({
            id: t.id || t._id || `recent-${idx}`,
            title: t.title,
            priority: normalizeTaskPriority(t.priority),
            status: normalizeTaskStatus(t.status),
            updatedAt: t.updatedAt,
          }))
        : [],
      weeklyCompletions: Array.isArray(raw.weeklyCompletions)
        ? raw.weeklyCompletions.map((point) => ({
            date: point.date || "",
            dayName: point.dayName || "",
            completedCount: Math.max(0, Number(point.completedCount) || 0),
          }))
        : [],
    };
  },

  async getTasks(params?: GetTasksParams): Promise<PaginatedTasksResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const queryParams: Record<string, string | number | boolean> = {
      page,
      limit,
    };

    if (params?.date) {
      queryParams.date = params.date;
    } else if (params?.noDeadline) {
      queryParams.noDeadline = true;
    } else if (params?.startDate && params?.endDate) {
      queryParams.startDate = params.startDate;
      queryParams.endDate = params.endDate;
    }

    const response = await apiClient.get<GetTasksResponse | ApiTask[]>(
      "tasks",
      { params: queryParams }
    );
    const payload = response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    const items = rawList
      .filter(
        (t) => (t.status || "").toUpperCase() !== "DELETED" && !t.deletedAt
      )
      .map(mapApiTaskToKanban);
    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async getDeletedTasks(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedTasksResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const response = await apiClient.get<GetTasksResponse | ApiTask[]>(
      "tasks",
      { params: { status: "DELETED", page, limit } }
    );
    const payload = response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    const items = rawList
      .filter(
        (t) =>
          (t.status || "").toUpperCase() === "DELETED" || Boolean(t.deletedAt)
      )
      .map(mapApiTaskToKanban);
    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async createTask(payload: CreateTaskPayload): Promise<KanbanTask | null> {
    const body: CreateTaskPayload = {
      title: payload.title.trim(),
      priority: payload.priority,
      ...(payload.description?.trim()
        ? { description: payload.description.trim() }
        : {}),
      ...(payload.deadline ? { deadline: payload.deadline } : {}),
      ...(payload.tags && payload.tags.length > 0 ? { tags: payload.tags } : {}),
    };

    const response = await apiClient.post<CreateTaskResponse | ApiTask>(
      "tasks",
      body
    );
    return extractSingleTaskResponse(response.data, "Failed to create task");
  },

  async updateTask(
    id: string,
    payload: UpdateTaskPayload
  ): Promise<KanbanTask | null> {
    const body: UpdateTaskPayload = {
      title: payload.title.trim(),
      description: payload.description?.trim() ?? "",
      priority: payload.priority,
      tags: payload.tags ?? [],
      ...(payload.deadline ? { deadline: payload.deadline } : {}),
    };

    const response = await apiClient.put<UpdateTaskResponse | ApiTask>(
      `tasks/${encodeURIComponent(id)}`,
      body
    );
    return extractSingleTaskResponse(response.data, "Failed to update task");
  },

  async updateTaskStatus(
    id: string,
    payload: UpdateTaskStatusPayload
  ): Promise<KanbanTask | null> {
    const response = await apiClient.put<UpdateTaskStatusResponse | ApiTask>(
      `tasks/${encodeURIComponent(id)}/status`,
      { status: payload.status }
    );
    return extractSingleTaskResponse(
      response.data,
      "Failed to update task status"
    );
  },

  async deleteTask(id: string): Promise<void> {
    const response = await apiClient.delete<DeleteTaskResponse>(
      `tasks/${encodeURIComponent(id)}`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(resData.message || "Failed to delete task");
    }
  },

  async restoreTask(id: string): Promise<KanbanTask | null> {
    const response = await apiClient.patch<RestoreTaskResponse | ApiTask>(
      `tasks/${encodeURIComponent(id)}/restore`
    );
    return extractSingleTaskResponse(response.data, "Failed to restore task");
  },

  ...taskSubtaskService,
};
