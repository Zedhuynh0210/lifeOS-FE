"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { invalidateAllTaskQueries } from "@/hooks/queries/kanban-tasks-cache";
import { getCookie } from "@/lib/cookies";
import { meetingTaskService } from "@/services/meeting-tasks";
import type {
  CreateMeetingTaskPayload,
  GetMeetingTasksParams,
  MeetingTasksResult,
  UpdateMeetingTaskPayload,
} from "@/types/meeting-task";

export const MEETING_TASKS_QUERY_KEY = ["meeting-tasks"] as const;

export function getMeetingTasksQueryKey(
  meetingId: string,
  params?: GetMeetingTasksParams
) {
  return params
    ? ([...MEETING_TASKS_QUERY_KEY, meetingId, params] as const)
    : ([...MEETING_TASKS_QUERY_KEY, meetingId] as const);
}

export function useMeetingTasksQuery(
  meetingId: string,
  params?: GetMeetingTasksParams,
  enabled = true
) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  const normalized: GetMeetingTasksParams = {
    ...(params?.assigneeId ? { assigneeId: params.assigneeId } : {}),
    ...(params?.status ? { status: params.status } : {}),
  };

  return useQuery<MeetingTasksResult>({
    queryKey: getMeetingTasksQueryKey(meetingId, normalized),
    queryFn: () => meetingTaskService.getMeetingTasks(meetingId, normalized),
    enabled: Boolean(token && meetingId && enabled),
    staleTime: 1000 * 30,
    placeholderData: keepPreviousData,
  });
}

export function useCreateMeetingTaskMutation(meetingId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMeetingTaskPayload) =>
      meetingTaskService.createMeetingTask(meetingId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getMeetingTasksQueryKey(meetingId),
      });
      invalidateAllTaskQueries(queryClient);
    },
  });
}

export function useUpdateMeetingTaskMutation(meetingId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      payload,
    }: {
      taskId: string;
      payload: UpdateMeetingTaskPayload;
    }) => meetingTaskService.updateMeetingTask(meetingId, taskId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getMeetingTasksQueryKey(meetingId),
      });
      invalidateAllTaskQueries(queryClient);
    },
  });
}

export function useDeleteMeetingTaskMutation(meetingId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) =>
      meetingTaskService.deleteMeetingTask(meetingId, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getMeetingTasksQueryKey(meetingId),
      });
      invalidateAllTaskQueries(queryClient, true);
    },
  });
}
