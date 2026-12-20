"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MEETINGS_QUERY_KEY } from "@/hooks/queries/use-meetings-query";
import { meetingService } from "@/services/meeting";
import type { MeetingItem } from "@/types/meeting";

export function getMeetingDetailQueryKey(id: string) {
  return [...MEETINGS_QUERY_KEY, "detail", id] as const;
}

export function useMeetingDetailQuery(
  id?: string | null,
  currentUserId?: string,
  enabled = true
) {
  return useQuery<MeetingItem>({
    queryKey: getMeetingDetailQueryKey(id || ""),
    queryFn: () => meetingService.getMeetingById(id!, currentUserId),
    enabled: enabled && Boolean(id),
    staleTime: 1000 * 15,
  });
}

export function useStartMeetingMutation(currentUserId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meetingService.startMeeting(id, currentUserId),
    onSuccess: (res, id) => {
      if (res.meeting) {
        queryClient.setQueryData(getMeetingDetailQueryKey(id), res.meeting);
      }
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useJoinMeetingMutation(currentUserId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meetingService.joinMeeting(id, currentUserId),
    onSuccess: (res, id) => {
      if (res.meeting) {
        queryClient.setQueryData(getMeetingDetailQueryKey(id), res.meeting);
      }
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useLeaveMeetingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meetingService.leaveMeeting(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useEndMeetingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meetingService.endMeeting(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}
