import apiClient from "@/lib/axios";
import {
  mapAttendanceSettings,
  mapMeetingAttendanceData,
} from "@/services/meeting-attendance-mappers";
import type {
  AttendanceHeartbeatPayload,
  MeetingAttendanceData,
  MeetingAttendanceSettings,
  UpdateAttendanceSettingsPayload,
} from "@/types/meeting-attendance";

const HEARTBEAT_TIMEOUT_MS = 20000;

function assertSuccess(raw: unknown, fallback: string) {
  if (raw && typeof raw === "object" && "success" in raw) {
    const rec = raw as { success?: boolean; message?: string };
    if (rec.success === false) {
      throw new Error(rec.message || fallback);
    }
  }
}

export const meetingAttendanceService = {
  async getAttendance(meetingId: string): Promise<MeetingAttendanceData> {
    const response = await apiClient.get(
      `meetings/${encodeURIComponent(meetingId)}/attendance`
    );
    assertSuccess(response.data, "Failed to load attendance report");
    return mapMeetingAttendanceData(response.data);
  },

  async updateSettings(
    meetingId: string,
    payload: UpdateAttendanceSettingsPayload
  ): Promise<MeetingAttendanceSettings> {
    const response = await apiClient.patch(
      `meetings/${encodeURIComponent(meetingId)}/attendance/settings`,
      payload
    );
    assertSuccess(response.data, "Failed to update attendance settings");
    const data =
      response.data && typeof response.data === "object" && "data" in response.data
        ? (response.data as { data?: Record<string, unknown> }).data
        : response.data;
    const rawSettings =
      data && typeof data === "object" && "attendanceSettings" in data
        ? (data as { attendanceSettings?: unknown }).attendanceSettings
        : data && typeof data === "object" && "settings" in data
          ? (data as { settings?: unknown }).settings
          : data;
    return mapAttendanceSettings(rawSettings);
  },

  async sendHeartbeat(
    meetingId: string,
    payload: AttendanceHeartbeatPayload
  ): Promise<unknown> {
    const body: AttendanceHeartbeatPayload = payload.cameraOff
      ? { cameraOff: true }
      : { cameraOff: false, imageBase64: payload.imageBase64 };
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/attendance/heartbeat`,
      body,
      { timeout: HEARTBEAT_TIMEOUT_MS }
    );
    assertSuccess(response.data, "Attendance heartbeat failed");
    return response.data;
  },
};
