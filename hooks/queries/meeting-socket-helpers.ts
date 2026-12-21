import type { QueryClient } from "@tanstack/react-query";
import { mapTaskInCaches } from "@/hooks/queries/kanban-tasks-cache";
import {
  MEETING_TASKS_QUERY_KEY,
  getMeetingTasksQueryKey,
} from "@/hooks/queries/use-meeting-tasks-query";
import { normalizeMeetingTask } from "@/services/meeting-tasks";
import { mapApiTaskToKanban } from "@/services/task-mappers";
import type {
  MeetingTaskItem,
  MeetingTasksResult,
  MeetingTasksSummary,
} from "@/types/meeting-task";
import type { ApiTask } from "@/types/task";

export type UnknownRecord = Record<string, unknown>;

export function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" ? (v as UnknownRecord) : null;
}

export function asString(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function extractMeetingId(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const meetingObj = asRecord(r.meeting);
  const taskObj = asRecord(r.task);
  const taskMeetingObj = asRecord(taskObj?.meetingId);
  return (
    asString(r.meetingId) ||
    asString(meetingObj?._id) ||
    asString(meetingObj?.id) ||
    asString(taskMeetingObj?._id) ||
    asString(taskMeetingObj?.id) ||
    asString(taskObj?.meetingId) ||
    asString(r._id) ||
    asString(r.id)
  );
}

export function extractTitle(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const meetingObj = asRecord(r.meeting);
  return (
    asString(r.title) || asString(r.meetingTitle) || asString(meetingObj?.title)
  );
}

export function extractActorName(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const userObj =
    asRecord(r.user) ||
    asRecord(r.participant) ||
    asRecord(r.host) ||
    asRecord(r.actor) ||
    asRecord(r.assignedBy);
  return (
    asString(r.userName) ||
    asString(r.participantName) ||
    asString(r.actorName) ||
    asString(userObj?.name) ||
    asString(userObj?.fullName)
  );
}

export function extractTaskTitle(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const taskObj = asRecord(r.task);
  return asString(r.taskTitle) || asString(taskObj?.title);
}

export function extractMessage(payload: unknown): string {
  const r = asRecord(payload);
  return r ? asString(r.message) : "";
}

function recomputeSummary(
  tasks: MeetingTaskItem[],
  prev: MeetingTasksSummary
): MeetingTasksSummary {
  if (tasks.length !== prev.total) return prev;
  const todo = tasks.filter((t) => t.status === "TODO").length;
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const inReview = tasks.filter((t) => t.status === "IN_REVIEW").length;
  const done = tasks.filter((t) => t.status === "DONE").length;
  const total = tasks.length;
  return {
    total,
    todo,
    inProgress,
    inReview,
    done,
    completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
  };
}

export function applyRealtimeTaskUpdate(
  queryClient: QueryClient,
  payload: unknown
): boolean {
  const rec = asRecord(payload);
  const rawTask = asRecord(rec?.task);
  if (!rawTask) return false;

  const meetingId = extractMeetingId(payload);
  const updatedMeetingTask = normalizeMeetingTask(rawTask, meetingId);
  const rawId = asString(rawTask._id) || asString(rawTask.id);

  if (updatedMeetingTask) {
    const queryKey = meetingId
      ? getMeetingTasksQueryKey(meetingId)
      : MEETING_TASKS_QUERY_KEY;

    queryClient.setQueriesData<MeetingTasksResult>({ queryKey }, (prev) => {
      if (!prev) return prev;
      const exists = prev.tasks.some((t) => t.id === updatedMeetingTask.id);
      if (!exists) return prev;
      const nextTasks = prev.tasks.map((t) =>
        t.id === updatedMeetingTask.id ? updatedMeetingTask : t
      );
      return {
        summary: recomputeSummary(nextTasks, prev.summary),
        tasks: nextTasks,
      };
    });
  }

  if (rawId) {
    const updatedKanbanTask = mapApiTaskToKanban({
      ...(rawTask as unknown as ApiTask),
      _id: rawId,
    });
    mapTaskInCaches(queryClient, (tasks) =>
      tasks.map((t) => (t.id === updatedKanbanTask.id ? updatedKanbanTask : t))
    );
  }

  return Boolean(updatedMeetingTask || rawId);
}
