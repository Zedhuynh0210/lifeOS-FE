import { normalizePagination } from "@/components/ui/pagination";
import { toVnIsoDeadline } from "@/lib/date";
import { normalizeTaskAiAnalysis } from "@/services/ai-task-analysis-mappers";
import type {
  ApiSubtask,
  ApiTask,
  ApiTaskPriority,
  ApiTaskStatus,
  GetTasksResponse,
  KanbanTask,
  PaginatedTasksResult,
  TaskAssignedByRef,
  TaskMeetingRef,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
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

export function mapApiSubtask(sub: ApiSubtask): TaskSubtask {
  return {
    id: sub._id,
    title: sub.title,
    done: Boolean(sub.isCompleted),
  };
}

function mapTaskMeetingRef(raw: ApiTask["meetingId"]): TaskMeetingRef | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    return { id: raw, title: "Meeting" };
  }
  const id = raw._id || raw.id || "";
  if (!id) return null;
  return { id, title: raw.title?.trim() || "Meeting" };
}

function mapTaskAssignedByRef(
  raw: ApiTask["assignedBy"]
): TaskAssignedByRef | null {
  if (!raw) return null;
  if (typeof raw === "string") return null;
  const id = raw._id || raw.id || "";
  const name = raw.name?.trim() || "";
  if (!name) return null;
  return { id, name, avatar: raw.avatar || undefined };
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
    meeting: mapTaskMeetingRef(task.meetingId),
    assignedBy: mapTaskAssignedByRef(task.assignedBy),
    rawRequirement: task.rawRequirement || undefined,
    aiAnalysis: normalizeTaskAiAnalysis(task.aiAnalysis),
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

export function extractSingleTaskResponse(
  resData: { success?: boolean; message?: string; data?: ApiTask } | ApiTask,
  fallbackError: string
): KanbanTask | null {
  if (resData && typeof resData === "object" && "success" in resData) {
    if (resData.success === false) {
      throw new Error(resData.message || fallbackError);
    }
    return resData.data?._id ? mapApiTaskToKanban(resData.data) : null;
  }

  if (resData && typeof resData === "object" && "_id" in resData) {
    return mapApiTaskToKanban(resData as ApiTask);
  }

  return null;
}

export function extractPaginatedTasks(
  payload: GetTasksResponse | ApiTask[],
  page: number,
  limit: number,
  filterFn: (task: ApiTask) => boolean
): PaginatedTasksResult {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];
  const items = rawList.filter(filterFn).map(mapApiTaskToKanban);
  const rawPagination =
    !Array.isArray(payload) && payload?.pagination
      ? payload.pagination
      : undefined;

  return {
    items,
    pagination: normalizePagination(rawPagination, items.length, page, limit),
  };
}
