import apiClient from "@/lib/axios";
import { normalizeTaskAiAnalysis } from "@/services/ai-task-analysis-mappers";
import {
  normalizeTaskPriority,
  normalizeTaskStatus,
} from "@/services/task-mappers";
import type {
  CreateMeetingTaskPayload,
  GetMeetingTasksParams,
  MeetingTaskItem,
  MeetingTasksResult,
  MeetingTasksSummary,
  UpdateMeetingTaskPayload,
} from "@/types/meeting-task";
import type { SocialUserSummary } from "@/types/social";
import type { TaskSubtask } from "@/types/task";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" ? (value as UnknownRecord) : null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeUserSummary(raw: unknown): SocialUserSummary | undefined {
  const r = asRecord(raw);
  if (!r) return undefined;
  const id = asString(r._id) || asString(r.id);
  if (!id) return undefined;
  const name = asString(r.name) || asString(r.fullName) || "Member";
  const email = asString(r.email);
  const avatar = asString(r.avatar) || undefined;
  return {
    id,
    name,
    email,
    avatar,
    isOnline: Boolean(r.isOnline),
  };
}

function normalizeSubtasks(raw: unknown, taskId: string): TaskSubtask[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry, idx) => {
      const r = asRecord(entry);
      if (!r) return null;
      const title = asString(r.title).trim();
      if (!title) return null;
      return {
        id: asString(r._id) || asString(r.id) || `sub-${taskId}-${idx}`,
        title,
        done: Boolean(r.isCompleted ?? r.done),
      };
    })
    .filter((item): item is TaskSubtask => item !== null);
}

export function normalizeMeetingTask(
  raw: unknown,
  fallbackMeetingId = ""
): MeetingTaskItem | null {
  const r = asRecord(raw);
  if (!r) return null;
  const id = asString(r._id) || asString(r.id);
  if (!id) return null;

  const meetingObj = asRecord(r.meetingId);
  const meetingId =
    (meetingObj ? asString(meetingObj._id) || asString(meetingObj.id) : "") ||
    asString(r.meetingId) ||
    fallbackMeetingId;

  const assigneeObj = normalizeUserSummary(r.userId ?? r.assignee);
  const assigneeId =
    assigneeObj?.id || asString(r.userId) || asString(r.assigneeId);

  const assignedBy = normalizeUserSummary(r.assignedBy);

  return {
    id,
    meetingId,
    title: asString(r.title, "Untitled task"),
    rawRequirement: asString(r.rawRequirement),
    description: asString(r.description),
    status: normalizeTaskStatus(asString(r.status)),
    priority: normalizeTaskPriority(asString(r.priority)),
    deadline: typeof r.deadline === "string" && r.deadline ? r.deadline : null,
    assigneeId,
    assignee: assigneeObj,
    assignedBy,
    subtasks: normalizeSubtasks(r.subtasks, id),
    aiAnalysis: normalizeTaskAiAnalysis(r.aiAnalysis),
    createdAt: typeof r.createdAt === "string" ? r.createdAt : null,
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : null,
  };
}

function normalizeSummary(
  raw: unknown,
  tasks: MeetingTaskItem[]
): MeetingTasksSummary {
  const r = asRecord(raw);
  if (r) {
    const total = Math.max(0, asNumber(r.total, tasks.length));
    const todo = Math.max(0, asNumber(r.todo, 0));
    const inProgress = Math.max(0, asNumber(r.inProgress, 0));
    const inReview = Math.max(0, asNumber(r.inReview, 0));
    const done = Math.max(0, asNumber(r.done, 0));
    const fallbackRate = total > 0 ? Math.round((done / total) * 100) : 0;
    const completionRate = Math.min(
      100,
      Math.max(0, Math.round(asNumber(r.completionRate, fallbackRate)))
    );
    return { total, todo, inProgress, inReview, done, completionRate };
  }

  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === "TODO").length;
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const inReview = tasks.filter((t) => t.status === "IN_REVIEW").length;
  const done = tasks.filter((t) => t.status === "DONE").length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, todo, inProgress, inReview, done, completionRate };
}

function unwrapData(payload: unknown): unknown {
  const r = asRecord(payload);
  if (r && "success" in r && r.success === false) {
    throw new Error(asString(r.message) || "Meeting task request failed");
  }
  return r && "data" in r ? r.data : payload;
}

export const meetingTaskService = {
  async getMeetingTasks(
    meetingId: string,
    params?: GetMeetingTasksParams
  ): Promise<MeetingTasksResult> {
    const query: Record<string, string> = {};
    if (params?.assigneeId) query.assigneeId = params.assigneeId;
    if (params?.status) query.status = params.status;

    const response = await apiClient.get(
      `meetings/${encodeURIComponent(meetingId)}/tasks`,
      { params: query }
    );
    const data = asRecord(unwrapData(response.data));
    const rawTasks = Array.isArray(data?.tasks)
      ? data.tasks
      : Array.isArray(data)
        ? data
        : [];
    const tasks = rawTasks
      .map((item) => normalizeMeetingTask(item, meetingId))
      .filter((item): item is MeetingTaskItem => item !== null);
    const summary = normalizeSummary(data?.summary, tasks);
    return { summary, tasks };
  },

  async createMeetingTask(
    meetingId: string,
    payload: CreateMeetingTaskPayload
  ): Promise<MeetingTaskItem | null> {
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/tasks`,
      payload
    );
    return normalizeMeetingTask(unwrapData(response.data), meetingId);
  },

  async updateMeetingTask(
    meetingId: string,
    taskId: string,
    payload: UpdateMeetingTaskPayload
  ): Promise<MeetingTaskItem | null> {
    const response = await apiClient.put(
      `meetings/${encodeURIComponent(meetingId)}/tasks/${encodeURIComponent(taskId)}`,
      payload
    );
    return normalizeMeetingTask(unwrapData(response.data), meetingId);
  },

  async deleteMeetingTask(meetingId: string, taskId: string): Promise<void> {
    const response = await apiClient.delete(
      `meetings/${encodeURIComponent(meetingId)}/tasks/${encodeURIComponent(taskId)}`
    );
    unwrapData(response.data);
  },
};
