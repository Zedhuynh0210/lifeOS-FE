"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MEETINGS_QUERY_KEY } from "@/hooks/queries/use-meetings-query";
import { meetingControlsService } from "@/services/meeting-controls";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";
import type {
  KickMeetingParticipantPayload,
  MuteMeetingParticipantPayload,
  PinMeetingParticipantPayload,
  ToggleMeetingHandPayload,
  UpdateMeetingSettingsPayload,
} from "@/types/meeting-controls";

export function useMuteMeetingMutation(meetingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MuteMeetingParticipantPayload) =>
      meetingControlsService.muteParticipants(meetingId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useKickMeetingParticipantMutation(meetingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: KickMeetingParticipantPayload) =>
      meetingControlsService.kickParticipant(meetingId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useUpdateMeetingSettingsMutation(meetingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateMeetingSettingsPayload) =>
      meetingControlsService.updateSettings(meetingId, payload),
    onSuccess: (res) => {
      if (res.controls) {
        meetingRealtimeStore.updateSessionMeta(meetingId, {
          controls: res.controls,
        });
      }
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function usePinMeetingParticipantMutation(meetingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PinMeetingParticipantPayload) =>
      meetingControlsService.pinParticipant(meetingId, payload),
    onSuccess: (res) => {
      if (res.controls) {
        meetingRealtimeStore.updateSessionMeta(meetingId, {
          controls: res.controls,
        });
      }
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}

export function useToggleMeetingHandMutation(meetingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload?: ToggleMeetingHandPayload) =>
      meetingControlsService.toggleHand(meetingId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}
