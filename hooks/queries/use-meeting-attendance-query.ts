"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCookie } from "@/lib/cookies";
import { MEETINGS_QUERY_KEY } from "@/hooks/queries/use-meetings-query";
import { meetingAttendanceService } from "@/services/meeting-attendance";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";
import type {
  MeetingAttendanceData,
  UpdateAttendanceSettingsPayload,
} from "@/types/meeting-attendance";

export const MEETING_ATTENDANCE_QUERY_KEY = ["meeting-attendance"] as const;

export function getMeetingAttendanceQueryKey(meetingId: string) {
  return [...MEETING_ATTENDANCE_QUERY_KEY, meetingId] as const;
}

export function useMeetingAttendanceQuery(meetingId: string, enabled = true) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  return useQuery<MeetingAttendanceData>({
    queryKey: getMeetingAttendanceQueryKey(meetingId),
    queryFn: () => meetingAttendanceService.getAttendance(meetingId),
    enabled: Boolean(token && meetingId && enabled),
    staleTime: 1000 * 15,
    refetchInterval: enabled ? 1000 * 30 : false,
  });
}

export function useUpdateAttendanceSettingsMutation(meetingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAttendanceSettingsPayload) =>
      meetingAttendanceService.updateSettings(meetingId, payload),
    onSuccess: (nextSettings) => {
      meetingRealtimeStore.updateSessionMeta(meetingId, {
        attendanceSettings: nextSettings,
      });
      queryClient.setQueryData<MeetingAttendanceData | undefined>(
        getMeetingAttendanceQueryKey(meetingId),
        (prev) => (prev ? { ...prev, settings: nextSettings } : prev)
      );
      void queryClient.invalidateQueries({
        queryKey: getMeetingAttendanceQueryKey(meetingId),
      });
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    },
  });
}
