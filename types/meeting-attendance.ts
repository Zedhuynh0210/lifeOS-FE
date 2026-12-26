import type { FaceProfileStatus } from "@/types/face-profile";

export type AttendanceRecordStatus =
  | "PRESENT"
  | "ABSENT"
  | "CAMERA_OFF"
  | "WRONG_PERSON"
  | "LEFT";

export interface MeetingAttendanceSettings {
  enabled: boolean;
  absenceThresholdMinutes: number;
  requireApprovedFace: boolean;
}

export interface FaceRosterEntry {
  userId: string;
  name: string;
  email?: string;
  avatar?: string;
  role?: "HOST" | "MEMBER";
  faceStatus: FaceProfileStatus;
  facePhotoUrl: string | null;
}

export interface AttendanceRecordItem {
  userId: string;
  name: string;
  email?: string;
  avatar?: string;
  status: AttendanceRecordStatus;
  attendanceRate: number;
  currentAbsentMinutes: number;
  totalPresentChecks: number;
  totalChecks: number;
  warningsCount: number;
  lastConfidence?: number | null;
  lastCheckedAt: string | null;
}

export interface MeetingAttendanceData {
  settings: MeetingAttendanceSettings;
  faceRoster: FaceRosterEntry[];
  records: AttendanceRecordItem[];
}

export type UpdateAttendanceSettingsPayload =
  Partial<MeetingAttendanceSettings>;

export interface AttendanceHeartbeatPayload {
  cameraOff: boolean;
  imageBase64?: string;
}

export type AttendanceAlertType = "ABSENCE_TIMEOUT" | "IDENTITY_MISMATCH";

export interface MeetingAttendanceWarning {
  meetingId: string;
  absentMinutes: number;
  thresholdMinutes: number;
  message: string;
}

export interface MeetingAttendanceHostAlert {
  id: string;
  meetingId: string;
  alertType: AttendanceAlertType;
  userId: string;
  userName: string;
  userAvatar?: string;
  absentMinutes: number;
  similarity: number | null;
  message: string;
  createdAt: number;
}

export interface MeetingAttendanceSummary {
  meetingId: string;
  meetingTitle?: string;
  totalTracked: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  totalAlerts: number;
}
