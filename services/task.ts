import apiClient from "@/lib/axios";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import {
  AddSubtaskResult,
  ApiSubtask,
  ApiTask,
  ApiTaskPriority,
  ApiTaskStatus,
  CreateSubtaskPayload,
  CreateSubtaskResponse,
  CreateTaskPayload,
  CreateTaskResponse,
  DeleteSubtaskResponse,
  DeleteTaskResponse,
  GetTasksResponse,
  KanbanTask,
  PaginatedTasksResult,
  RestoreTaskResponse,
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
  if (!dateStr || !dateStr.trim()) return undefined;
  const parsed = new Date(
    dateStr.includes("T") ? dateStr : `${dateStr.trim()}T17:00:00.000Z`
  );
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString();
}

export const taskService = {
  async getTasks(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedTasksResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const response = await apiClient.get<GetTasksResponse | ApiTask[]>("tasks", {
      params: { page, limit },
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
