"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { meetingService } from "@/services/meeting";
import type {
  CreateMeetingPayload,
  GetMeetingsParams,
  InviteParticipantsPayload,
  MeetingsPageResult,
  RsvpMeetingPayload,
  UpdateMeetingPayload,
} from "@/types/meeting";

export const MEETINGS_QUERY_KEY = ["meetings"] as const;

export function useMeetingsQuery(
  params: GetMeetingsParams,
  currentUserId?: string,
  enabled = true
) {
  return useQuery<MeetingsPageResult>({
    queryKey: [
      ...MEETINGS_QUERY_KEY,
      params.role || "all",
      params.status || "",
      params.page ?? 1,
      params.limit ?? 20,
    ] as const,
    queryFn: () => meetingService.getMeetings(params, currentUserId),
    enabled,
    staleTime: 1000 * 30,
  });
}

export function useCreateMeetingMutation(currentUserId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMeetingPayload) =>
      meetingService.createMeeting(payload, currentUserId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useUpdateMeetingMutation(currentUserId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateMeetingPayload;
    }) => meetingService.updateMeeting(id, payload, currentUserId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useRsvpMeetingMutation(currentUserId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RsvpMeetingPayload }) =>
      meetingService.rsvpMeeting(id, payload, currentUserId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useInviteMeetingParticipantsMutation(currentUserId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: InviteParticipantsPayload;
    }) => meetingService.inviteParticipants(id, payload, currentUserId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useCancelMeetingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meetingService.cancelMeeting(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}
