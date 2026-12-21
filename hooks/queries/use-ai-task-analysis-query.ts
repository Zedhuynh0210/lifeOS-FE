"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  invalidateAllTaskQueries,
  mapTaskInCaches,
} from "@/hooks/queries/kanban-tasks-cache";
import {
  MEETING_TASKS_QUERY_KEY,
  getMeetingTasksQueryKey,
} from "@/hooks/queries/use-meeting-tasks-query";
import { aiTaskAnalysisService } from "@/services/ai-task-analysis";
import type {
  AiAnalyzeAllMeetingTasksPayload,
  AiAnalyzeTaskPayload,
} from "@/types/ai-task-analysis";
import type { MeetingTaskItem, MeetingTasksResult } from "@/types/meeting-task";

function patchMeetingTasksInCache(
  queryClient: ReturnType<typeof useQueryClient>,
  meetingId: string,
  updatedItems: MeetingTaskItem[]
) {
  if (updatedItems.length === 0) return;
  const byId = new Map(updatedItems.map((item) => [item.id, item]));
  queryClient.setQueriesData<MeetingTasksResult>(
    { queryKey: getMeetingTasksQueryKey(meetingId) },
    (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) => byId.get(t.id) ?? t),
      };
    }
  );
}

export function useAnalyzePersonalTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload?: AiAnalyzeTaskPayload;
    }) => aiTaskAnalysisService.analyzePersonalTask(taskId, payload),
    onSuccess: (res) => {
      if (res.task) {
        const updated = res.task;
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) => (t.id === updated.id ? updated : t))
        );
      }
      invalidateAllTaskQueries(queryClient);
      void queryClient.invalidateQueries({ queryKey: MEETING_TASKS_QUERY_KEY });
    },
  });
}

export function useAnalyzeMeetingTaskMutation(meetingId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload?: AiAnalyzeTaskPayload;
    }) =>
      aiTaskAnalysisService.analyzeMeetingTask(meetingId, taskId, payload),
    onSuccess: (res) => {
      if (res.meetingTask) {
        patchMeetingTasksInCache(queryClient, meetingId, [res.meetingTask]);
      }
      if (res.task) {
        const updated = res.task;
        mapTaskInCaches(queryClient, (tasks) =>
          tasks.map((t) => (t.id === updated.id ? updated : t))
        );
      }
      void queryClient.invalidateQueries({
        queryKey: getMeetingTasksQueryKey(meetingId),
      });
      invalidateAllTaskQueries(queryClient);
    },
  });
}

export function useAnalyzeAllMeetingTasksMutation(meetingId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload?: AiAnalyzeAllMeetingTasksPayload) =>
      aiTaskAnalysisService.analyzeAllMeetingTasks(meetingId, payload),
    onSuccess: (res) => {
      if (res.tasks.length > 0) {
        patchMeetingTasksInCache(queryClient, meetingId, res.tasks);
      }
      void queryClient.invalidateQueries({
        queryKey: getMeetingTasksQueryKey(meetingId),
      });
      invalidateAllTaskQueries(queryClient);
    },
  });
}
