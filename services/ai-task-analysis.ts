import apiClient from "@/lib/axios";
import { normalizeTaskAiAnalysis } from "@/services/ai-task-analysis-mappers";
import { normalizeMeetingTask } from "@/services/meeting-tasks";
import { mapApiTaskToKanban } from "@/services/task-mappers";
import type {
  AiAnalyzeAllMeetingTasksPayload,
  AiAnalyzeTaskPayload,
  AnalyzeAllMeetingTasksResult,
  AnalyzeSingleTaskResult,
} from "@/types/ai-task-analysis";
import type { MeetingTaskItem } from "@/types/meeting-task";
import type { ApiTask } from "@/types/task";

export const AI_ANALYZE_TIMEOUT_MS = 35000;

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as UnknownRecord)
    : null;
}

function asCount(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : fallback;
}

function buildSingleBody(payload?: AiAnalyzeTaskPayload): AiAnalyzeTaskPayload {
  return {
    applyToTask: payload?.applyToTask ?? true,
    replaceSubtasks: payload?.replaceSubtasks ?? true,
    language: payload?.language ?? "vi",
  };
}

function parseSingleResult(
  rawEnvelope: unknown,
  fallbackMeetingId = ""
): AnalyzeSingleTaskResult {
  const env = asRecord(rawEnvelope) ?? {};
  if ("success" in env && env.success === false) {
    throw new Error(
      typeof env.message === "string" && env.message
        ? env.message
        : "AI task analysis failed"
    );
  }

  const data = asRecord(env.data) ?? env;
  const rawTask = asRecord(data.task) ?? (data._id ? data : null);
  const aiAnalysis = normalizeTaskAiAnalysis(
    data.aiAnalysis ?? data.analysis ?? rawTask?.aiAnalysis
  );

  const task =
    rawTask && typeof rawTask._id === "string"
      ? mapApiTaskToKanban(rawTask as unknown as ApiTask)
      : null;
  const meetingTask = rawTask
    ? normalizeMeetingTask(rawTask, fallbackMeetingId)
    : null;

  return {
    task,
    meetingTask,
    aiAnalysis,
    message: typeof env.message === "string" ? env.message : undefined,
  };
}

export const aiTaskAnalysisService = {
  async analyzePersonalTask(
    taskId: string,
    payload?: AiAnalyzeTaskPayload
  ): Promise<AnalyzeSingleTaskResult> {
    const response = await apiClient.post(
      `tasks/${encodeURIComponent(taskId)}/analyze`,
      buildSingleBody(payload),
      { timeout: AI_ANALYZE_TIMEOUT_MS }
    );
    return parseSingleResult(response.data);
  },

  async analyzeMeetingTask(
    meetingId: string,
    taskId: string,
    payload?: AiAnalyzeTaskPayload
  ): Promise<AnalyzeSingleTaskResult> {
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/tasks/${encodeURIComponent(taskId)}/analyze`,
      buildSingleBody(payload),
      { timeout: AI_ANALYZE_TIMEOUT_MS }
    );
    return parseSingleResult(response.data, meetingId);
  },

  async analyzeAllMeetingTasks(
    meetingId: string,
    payload?: AiAnalyzeAllMeetingTasksPayload
  ): Promise<AnalyzeAllMeetingTasksResult> {
    const body: AiAnalyzeAllMeetingTasksPayload = {
      ...buildSingleBody(payload),
      forceReanalyze: payload?.forceReanalyze ?? false,
    };
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/tasks/analyze-all`,
      body,
      { timeout: AI_ANALYZE_TIMEOUT_MS }
    );

    const env = asRecord(response.data) ?? {};
    if ("success" in env && env.success === false) {
      throw new Error(
        typeof env.message === "string" && env.message
          ? env.message
          : "Bulk AI task analysis failed"
      );
    }

    const data = asRecord(env.data) ?? env;
    const rawTasks = Array.isArray(data.tasks)
      ? data.tasks
      : Array.isArray(data.results)
        ? data.results
        : [];
    const tasks = rawTasks
      .map((item) => {
        const rec = asRecord(item);
        return normalizeMeetingTask(rec?.task ?? item, meetingId);
      })
      .filter((t): t is MeetingTaskItem => t !== null);

    const analyzedCount = asCount(
      data.analyzedCount ?? data.analyzed ?? data.succeeded,
      tasks.length
    );
    const skippedCount = asCount(data.skippedCount ?? data.skipped, 0);
    const failedCount = asCount(data.failedCount ?? data.failed, 0);
    const total = asCount(
      data.total ?? data.totalCount,
      analyzedCount + skippedCount + failedCount
    );

    return {
      total,
      analyzedCount,
      skippedCount,
      failedCount,
      tasks,
      message: typeof env.message === "string" ? env.message : undefined,
    };
  },
};
