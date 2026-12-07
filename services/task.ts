import apiClient from "@/lib/axios";
import { toVnIsoDeadline } from "@/lib/date";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import {
  AddSubtaskResult,
  ApiSubtask,
  ApiTask,
  ApiTaskDashboardData,
  ApiTaskPriority,
  ApiTaskStatus,
  CreateSubtaskPayload,
  CreateSubtaskResponse,
  CreateTaskPayload,
  CreateTaskResponse,
  DeleteSubtaskResponse,
  DeleteTaskResponse,
  GetTasksParams,
  GetTasksResponse,
  KanbanTask,
  PaginatedTasksResult,
  RestoreTaskResponse,
  TaskAnalytics,
  TaskAnalyticsResponse,
  TaskCalendarData,
  TaskCalendarDaySummary,
  TaskCalendarResponse,
  TaskDashboardData,
  TaskDashboardResponse,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
  UpdateSubtaskPayload,
  UpdateSubtaskResponse,
  UpdateSubtaskResult,
  UpdateTaskPayload,
  UpdateTaskResponse,
  UpdateTaskStatusPayload,
  UpdateTaskStatusResponse,
} from "@/types/task";

export function normalizeTaskStatus(status?: string): TaskStatus {
  const normalized = (status || "").trim().toUpperCase();
  switch (normalized) {
    case "IN_PROGRESS":
    case "INPROGRESS":
    case "DOING":
      return "IN_PROGRESS";
    case "IN_REVIEW":
    case "REVIEW":
      return "IN_REVIEW";
    case "DONE":
    case "COMPLETED":
      return "DONE";
    case "TODO":
    default:
      return "TODO";
  }
}

export function normalizeTaskPriority(priority?: string): TaskPriority {
  const normalized = (priority || "").trim().toUpperCase();
  switch (normalized) {
    case "URGENT":
      return "urgent";
    case "HIGH":
      return "high";
    case "LOW":
      return "low";
    case "MEDIUM":
    default:
      return "medium";
  }
}

export function mapApiTaskToKanban(task: ApiTask): KanbanTask {
  return {
    id: task._id,
    title: task.title,
    description: task.description || undefined,
    status: normalizeTaskStatus(task.status),
    priority: normalizeTaskPriority(task.priority),
    tags: Array.isArray(task.tags) ? task.tags.filter(Boolean) : [],
    deadline: task.deadline || undefined,
    subtasks: Array.isArray(task.subtasks)
      ? task.subtasks.map((sub, idx) => ({
          id: sub._id || `sub-${task._id}-${idx}`,
          title: sub.title,
          done: Boolean(sub.isCompleted),
        }))
      : [],
    userId: task.userId,
    completedAt: task.completedAt ?? null,
    deletedAt: task.deletedAt ?? null,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export function toApiTaskPriority(priority: TaskPriority): ApiTaskPriority {
  return priority.toUpperCase();
}

export function toApiTaskStatus(status: TaskStatus): ApiTaskStatus {
  return status;
}

export function toIsoDeadline(dateStr?: string): string | undefined {
  return toVnIsoDeadline(dateStr);
}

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

    const totalTasks = Number(raw.totalTasks) || 0;
    const todoCount = Number(raw.todoCount) || 0;
    const inProgressCount = Number(raw.inProgressCount) || 0;
    const inReviewCount = Number(raw.inReviewCount) || 0;
    const completedCount = Number(raw.completedCount) || 0;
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
      totalTasks,
      todoCount,
      inProgressCount,
      inReviewCount,
      completedCount,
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

  async getTasksCalendar(
    month: number,
    year: number
  ): Promise<TaskCalendarData> {
    const response = await apiClient.get<
      TaskCalendarResponse | Partial<TaskCalendarData>
    >("tasks/calendar", {
      params: { month, year },
    });
    const resData = response.data;

    let raw: Partial<TaskCalendarData> = {};
    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to load task calendar");
      }
      raw = resData.data ?? {};
    } else if (resData && typeof resData === "object") {
      raw = resData as Partial<TaskCalendarData>;
    }

    const normalizeCalendarDateKey = (rawKey: string): string => {
      const match = rawKey.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (!match) return rawKey.trim();
      const [, y, m, d] = match;
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    };

    const normalizeDaySummary = (
      summary: Record<string, unknown>
    ): TaskCalendarDaySummary => {
      const todo = Number(summary.todo) || 0;
      const inProgress = Number(summary.inProgress) || 0;
      const inReview = Number(summary.inReview) || 0;
      const done = Number(summary.done ?? summary.completed) || 0;
      const overdue = Number(summary.overdue) || 0;
      const explicitTotal = Number(summary.total ?? summary.totalTasks) || 0;
      const total =
        explicitTotal > 0 ? explicitTotal : todo + inProgress + inReview + done;

      return { total, todo, inProgress, inReview, done, overdue };
    };

    const normalizedDays: Record<string, TaskCalendarDaySummary> = {};
    if (Array.isArray(raw.days)) {
      for (const entry of raw.days as Array<Record<string, unknown>>) {
        if (!entry || typeof entry !== "object") continue;
        const rawDate = String(entry.date ?? entry.dateKey ?? "");
        if (!rawDate) continue;
        normalizedDays[normalizeCalendarDateKey(rawDate)] =
          normalizeDaySummary(entry);
      }
    } else if (raw.days && typeof raw.days === "object") {
      for (const [dateKey, summary] of Object.entries(raw.days)) {
        if (!summary || typeof summary !== "object") continue;
        normalizedDays[normalizeCalendarDateKey(dateKey)] = normalizeDaySummary(
          summary as unknown as Record<string, unknown>
        );
      }
    }

    return {
      month: Number(raw.month) || month,
      year: Number(raw.year) || year,
      noDeadlineCount: Number(raw.noDeadlineCount) || 0,
      days: normalizedDays,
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

    const response = await apiClient.get<GetTasksResponse | ApiTask[]>("tasks", {
      params: queryParams,
    });
    const payload = response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    const items = rawList
      .filter((t) => (t.status || "").toUpperCase() !== "DELETED" && !t.deletedAt)
      .map(mapApiTaskToKanban);
    const rawPagination =
      !Array.isArray(payload) && payload?.pagination ? payload.pagination : undefined;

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
    const response = await apiClient.get<GetTasksResponse | ApiTask[]>("tasks", {
      params: { status: "DELETED", page, limit },
    });
    const payload = response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    const items = rawList
      .filter((t) => (t.status || "").toUpperCase() === "DELETED" || Boolean(t.deletedAt))
      .map(mapApiTaskToKanban);
    const rawPagination =
      !Array.isArray(payload) && payload?.pagination ? payload.pagination : undefined;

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

    const response = await apiClient.post<CreateTaskResponse | ApiTask>("tasks", body);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to create task");
      }
      return resData.data?._id ? mapApiTaskToKanban(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiTaskToKanban(resData as ApiTask);
    }

    return null;
  },

  async updateTask(id: string, payload: UpdateTaskPayload): Promise<KanbanTask | null> {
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
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to update task");
      }
      return resData.data?._id ? mapApiTaskToKanban(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiTaskToKanban(resData as ApiTask);
    }

    return null;
  },

  async updateTaskStatus(
    id: string,
    payload: UpdateTaskStatusPayload
  ): Promise<KanbanTask | null> {
    const response = await apiClient.put<UpdateTaskStatusResponse | ApiTask>(
      `tasks/${encodeURIComponent(id)}/status`,
      { status: payload.status }
    );
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to update task status");
      }
      return resData.data?._id ? mapApiTaskToKanban(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiTaskToKanban(resData as ApiTask);
    }

    return null;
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
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to restore task");
      }
      return resData.data?._id ? mapApiTaskToKanban(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiTaskToKanban(resData as ApiTask);
    }

    return null;
  },

  async addSubtask(
    taskId: string,
    payload: CreateSubtaskPayload
  ): Promise<AddSubtaskResult | null> {
    const body: CreateSubtaskPayload = {
      title: payload.title.trim(),
      isCompleted: payload.isCompleted ?? false,
    };

    const response = await apiClient.post<
      CreateSubtaskResponse | ApiTask | ApiSubtask
    >(`tasks/${encodeURIComponent(taskId)}/subtasks`, body);
    const resData = response.data;

    const mapSubtask = (sub: ApiSubtask): TaskSubtask => ({
      id: sub._id,
      title: sub.title,
      done: Boolean(sub.isCompleted),
    });

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to add subtask");
      }

      if (resData.subtask && "_id" in resData.subtask) {
        return { createdSubtask: mapSubtask(resData.subtask) };
      }

      const data = resData.data;
      if (data && typeof data === "object") {
        if ("subtasks" in data && Array.isArray(data.subtasks)) {
          return { updatedTask: mapApiTaskToKanban(data as ApiTask) };
        }
        if ("_id" in data && "title" in data) {
          return { createdSubtask: mapSubtask(data as ApiSubtask) };
        }
      }
      return null;
    }

    if (resData && typeof resData === "object") {
      if ("subtasks" in resData && Array.isArray(resData.subtasks)) {
        return { updatedTask: mapApiTaskToKanban(resData as ApiTask) };
      }
      if ("_id" in resData && "title" in resData) {
        return { createdSubtask: mapSubtask(resData as ApiSubtask) };
      }
    }

    return null;
  },

  async updateSubtask(
    taskId: string,
    subtaskId: string,
    payload: UpdateSubtaskPayload
  ): Promise<UpdateSubtaskResult | null> {
    const body: UpdateSubtaskPayload = {
      title: payload.title.trim(),
      isCompleted: payload.isCompleted,
    };

    const response = await apiClient.put<
      UpdateSubtaskResponse | ApiTask | ApiSubtask
    >(
      `tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`,
      body
    );
    const resData = response.data;

    const mapSubtask = (sub: ApiSubtask): TaskSubtask => ({
      id: sub._id,
      title: sub.title,
      done: Boolean(sub.isCompleted),
    });

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to update subtask");
      }

      if (resData.subtask && "_id" in resData.subtask) {
        return { updatedSubtask: mapSubtask(resData.subtask) };
      }

      const data = resData.data;
      if (data && typeof data === "object") {
        if ("subtasks" in data && Array.isArray(data.subtasks)) {
          return { updatedTask: mapApiTaskToKanban(data as ApiTask) };
        }
        if ("_id" in data && "title" in data) {
          return { updatedSubtask: mapSubtask(data as ApiSubtask) };
        }
      }
      return null;
    }

    if (resData && typeof resData === "object") {
      if ("subtasks" in resData && Array.isArray(resData.subtasks)) {
        return { updatedTask: mapApiTaskToKanban(resData as ApiTask) };
      }
      if ("_id" in resData && "title" in resData) {
        return { updatedSubtask: mapSubtask(resData as ApiSubtask) };
      }
    }

    return null;
  },

  async deleteSubtask(
    taskId: string,
    subtaskId: string
  ): Promise<KanbanTask | null> {
    const response = await apiClient.delete<DeleteSubtaskResponse | ApiTask>(
      `tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`
    );
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to delete subtask");
      }
      return resData.data && "_id" in resData.data
        ? mapApiTaskToKanban(resData.data)
        : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiTaskToKanban(resData as ApiTask);
    }

    return null;
  },
};
