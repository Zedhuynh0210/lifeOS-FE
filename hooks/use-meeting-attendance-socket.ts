"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { playAttendanceAlertChime } from "@/lib/attendance-alert-sound";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import {
  asRecord,
  asString,
  extractMeetingId,
} from "@/hooks/queries/meeting-socket-helpers";
import { getMeetingAttendanceQueryKey } from "@/hooks/queries/use-meeting-attendance-query";
import { getMeetingDetailQueryKey } from "@/hooks/queries/use-meeting-room-query";
import {
  mapAttendanceSettings,
  mapFaceRosterList,
} from "@/services/meeting-attendance-mappers";
import { meetingAttendanceUiStore } from "@/store/meeting-attendance-ui-store";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";
import type { MeetingItem } from "@/types/meeting";
import type {
  AttendanceAlertType,
  AttendanceRecordItem,
  AttendanceRecordStatus,
  MeetingAttendanceData,
} from "@/types/meeting-attendance";

function normalizeStatus(raw: unknown): AttendanceRecordStatus {
  const upper = String(raw || "ABSENT").toUpperCase();
  if (upper === "PRESENT") return "PRESENT";
  if (upper === "CAMERA_OFF") return "CAMERA_OFF";
  if (upper === "WRONG_PERSON") return "WRONG_PERSON";
  if (upper === "LEFT") return "LEFT";
  return "ABSENT";
}

function asNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function useMeetingAttendanceSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { user } = useAuthStore();
  const currentUserId = user?._id;

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socket = connectNotificationSocket(token);

    const handleFaceRoster = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;
      const roster = mapFaceRosterList(rec.faceRoster ?? rec.roster);
      meetingRealtimeStore.updateSessionMeta(meetingId, { faceRoster: roster });
      queryClient.setQueryData<MeetingAttendanceData | undefined>(
        getMeetingAttendanceQueryKey(meetingId),
        (prev) => (prev ? { ...prev, faceRoster: roster } : prev)
      );
    };

    const handleAttendanceUpdated = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const userObj = asRecord(rec.user);
      const userId =
        asString(rec.userId) || asString(userObj?._id) || asString(userObj?.id);
      if (!userId) return;

      const status = normalizeStatus(rec.status);
      const absentMinutes = Math.max(
        0,
        Number(asNum(rec.absentMinutes, 0).toFixed(1))
      );
      const similarity =
        typeof rec.similarity === "number" ? rec.similarity : null;

      if (currentUserId && userId === currentUserId && status === "PRESENT") {
        meetingAttendanceUiStore.clearMemberWarningForMeeting(meetingId);
      }

      queryClient.setQueryData<MeetingAttendanceData | undefined>(
        getMeetingAttendanceQueryKey(meetingId),
        (prev) => {
          if (!prev) return prev;
          const exists = prev.records.some((r) => r.userId === userId);
          if (!exists) {
            const rosterMatch = prev.faceRoster.find((f) => f.userId === userId);
            const nextItem: AttendanceRecordItem = {
              userId,
              name:
                asString(userObj?.name) || rosterMatch?.name || "Participant",
              email: asString(userObj?.email) || rosterMatch?.email,
              avatar: asString(userObj?.avatar) || rosterMatch?.avatar,
              status,
              attendanceRate: status === "PRESENT" ? 100 : 0,
              currentAbsentMinutes: absentMinutes,
              totalPresentChecks: status === "PRESENT" ? 1 : 0,
              totalChecks: 1,
              warningsCount: 0,
              lastConfidence: similarity,
              lastCheckedAt: new Date().toISOString(),
            };
            return { ...prev, records: [...prev.records, nextItem] };
          }
          return {
            ...prev,
            records: prev.records.map((r) =>
              r.userId === userId
                ? {
                    ...r,
                    status,
                    currentAbsentMinutes: absentMinutes,
                    lastConfidence: similarity ?? r.lastConfidence,
                    lastCheckedAt: new Date().toISOString(),
                  }
                : r
            ),
          };
        }
      );

      void queryClient.invalidateQueries({
        queryKey: getMeetingAttendanceQueryKey(meetingId),
      });
    };

    const handleAttendanceWarning = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const absentMinutes = Math.max(0, Math.round(asNum(rec.absentMinutes, 0)));
      const thresholdMinutes = Math.max(
        1,
        Math.round(asNum(rec.thresholdMinutes, 10))
      );
      const message =
        asString(rec.message) ||
        `You have been away from camera for ${absentMinutes}/${thresholdMinutes} minutes. Please return to the camera.`;

      meetingAttendanceUiStore.setMemberWarning({
        meetingId,
        absentMinutes,
        thresholdMinutes,
        message,
      });

      toast.warning(message, { duration: 10000 });
    };

    const handleAttendanceAlert = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const alertType: AttendanceAlertType =
        String(rec.alertType || "").toUpperCase() === "IDENTITY_MISMATCH"
          ? "IDENTITY_MISMATCH"
          : "ABSENCE_TIMEOUT";
      const userObj = asRecord(rec.user);
      const userId =
        asString(userObj?._id) ||
        asString(userObj?.id) ||
        asString(rec.userId);
      const userName =
        asString(userObj?.name) || asString(rec.userName) || "Participant";
      const userAvatar = asString(userObj?.avatar) || undefined;
      const absentMinutes = Math.max(0, Number(asNum(rec.absentMinutes, 0).toFixed(1)));
      const similarity =
        typeof rec.similarity === "number" ? rec.similarity : null;
      const message =
        asString(rec.message) ||
        (alertType === "IDENTITY_MISMATCH"
          ? `${userName} failed face identity verification twice.`
          : `${userName} has been absent for ${absentMinutes} minutes.`);

      playAttendanceAlertChime();

      meetingAttendanceUiStore.setHostAlert({
        id: `${meetingId}-${userId}-${Date.now()}`,
        meetingId,
        alertType,
        userId,
        userName,
        userAvatar,
        absentMinutes,
        similarity,
        message,
        createdAt: Date.now(),
      });

      void queryClient.invalidateQueries({
        queryKey: getMeetingAttendanceQueryKey(meetingId),
      });
    };

    const handleSettingsUpdated = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const nextSettings = mapAttendanceSettings(
        rec.attendanceSettings ?? rec.settings
      );

      meetingRealtimeStore.updateSessionMeta(meetingId, {
        attendanceSettings: nextSettings,
      });

      if (!nextSettings.enabled) {
        meetingAttendanceUiStore.clearRoomAlerts(meetingId);
      }

      queryClient.setQueryData<MeetingAttendanceData | undefined>(
        getMeetingAttendanceQueryKey(meetingId),
        (prev) => (prev ? { ...prev, settings: nextSettings } : prev)
      );
      queryClient.setQueryData<MeetingItem | undefined>(
        getMeetingDetailQueryKey(meetingId),
        (prev) => (prev ? { ...prev, attendanceSettings: nextSettings } : prev)
      );
    };

    socket.on("meeting:face_roster", handleFaceRoster);
    socket.on("meeting:attendance_updated", handleAttendanceUpdated);
    socket.on("meeting:attendance_warning", handleAttendanceWarning);
    socket.on("meeting:attendance_alert", handleAttendanceAlert);
    socket.on("meeting:attendance_settings_updated", handleSettingsUpdated);

    return () => {
      socket.off("meeting:face_roster", handleFaceRoster);
      socket.off("meeting:attendance_updated", handleAttendanceUpdated);
      socket.off("meeting:attendance_warning", handleAttendanceWarning);
      socket.off("meeting:attendance_alert", handleAttendanceAlert);
      socket.off("meeting:attendance_settings_updated", handleSettingsUpdated);
    };
  }, [queryClient, pathname, currentUserId]);
}
