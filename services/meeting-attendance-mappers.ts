import type { FaceProfileStatus } from "@/types/face-profile";
import type {
  AttendanceRecordItem,
  AttendanceRecordStatus,
  FaceRosterEntry,
  MeetingAttendanceData,
  MeetingAttendanceSettings,
  MeetingAttendanceSummary,
} from "@/types/meeting-attendance";

type UnknownRecord = Record<string, unknown>;

function toRec(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as UnknownRecord)
    : null;
}

function toStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function toNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeFaceStatus(raw: unknown): FaceProfileStatus {
  const upper = String(raw || "NONE").toUpperCase();
  if (upper === "APPROVED") return "APPROVED";
  if (upper === "PENDING") return "PENDING";
  if (upper === "REJECTED") return "REJECTED";
  return "NONE";
}

function normalizeAttendanceStatus(raw: unknown): AttendanceRecordStatus {
  const upper = String(raw || "ABSENT").toUpperCase();
  if (upper === "PRESENT") return "PRESENT";
  if (upper === "CAMERA_OFF") return "CAMERA_OFF";
  if (upper === "WRONG_PERSON") return "WRONG_PERSON";
  if (upper === "LEFT") return "LEFT";
  return "ABSENT";
}

export const DEFAULT_ATTENDANCE_SETTINGS: MeetingAttendanceSettings = {
  enabled: false,
  absenceThresholdMinutes: 10,
  requireApprovedFace: false,
};

export function mapAttendanceSettings(raw: unknown): MeetingAttendanceSettings {
  const rec = toRec(raw);
  if (!rec) return { ...DEFAULT_ATTENDANCE_SETTINGS };
  const threshold = Math.min(
    60,
    Math.max(1, Math.round(toNum(rec.absenceThresholdMinutes, 10)))
  );
  return {
    enabled: Boolean(rec.enabled),
    absenceThresholdMinutes: threshold,
    requireApprovedFace: Boolean(rec.requireApprovedFace),
  };
}

export function mapFaceRosterList(raw: unknown): FaceRosterEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry): FaceRosterEntry | null => {
      const rec = toRec(entry);
      if (!rec) return null;
      const userObj = toRec(rec.user) ?? toRec(rec.userId);
      const userId =
        toStr(userObj?._id) ||
        toStr(userObj?.id) ||
        toStr(rec.userId) ||
        toStr(rec._id) ||
        toStr(rec.id);
      if (!userId) return null;
      const faceObj = toRec(rec.faceProfile);
      return {
        userId,
        name:
          toStr(rec.name) ||
          toStr(userObj?.name) ||
          toStr(userObj?.email) ||
          "Member",
        email: toStr(rec.email) || toStr(userObj?.email) || undefined,
        avatar: toStr(rec.avatar) || toStr(userObj?.avatar) || undefined,
        role: String(rec.role || "").toUpperCase() === "HOST" ? "HOST" : "MEMBER",
        faceStatus: normalizeFaceStatus(
          rec.faceStatus ?? faceObj?.status ?? rec.status
        ),
        facePhotoUrl:
          toStr(rec.facePhotoUrl) || toStr(faceObj?.facePhotoUrl) || null,
      };
    })
    .filter((item): item is FaceRosterEntry => item !== null);
}

export function mapAttendanceRecord(raw: unknown): AttendanceRecordItem | null {
  const rec = toRec(raw);
  if (!rec) return null;
  const userObj = toRec(rec.user) ?? toRec(rec.userId);
  const userId =
    toStr(userObj?._id) ||
    toStr(userObj?.id) ||
    toStr(rec.userId) ||
    toStr(rec._id);
  if (!userId) return null;

  const totalChecks = Math.max(0, Math.round(toNum(rec.totalChecks, 0)));
  const totalPresentChecks = Math.max(
    0,
    Math.round(toNum(rec.totalPresentChecks ?? rec.presentChecks, 0))
  );
  const fallbackRate =
    totalChecks > 0 ? Math.round((totalPresentChecks / totalChecks) * 100) : 0;

  return {
    userId,
    name:
      toStr(rec.name) ||
      toStr(userObj?.name) ||
      toStr(userObj?.email) ||
      "Member",
    email: toStr(rec.email) || toStr(userObj?.email) || undefined,
    avatar: toStr(rec.avatar) || toStr(userObj?.avatar) || undefined,
    status: normalizeAttendanceStatus(rec.status ?? rec.currentStatus),
    attendanceRate: Math.min(
      100,
      Math.max(0, Math.round(toNum(rec.attendanceRate, fallbackRate)))
    ),
    currentAbsentMinutes: Math.max(
      0,
      Number(toNum(rec.currentAbsentMinutes, 0).toFixed(1))
    ),
    totalPresentChecks,
    totalChecks,
    warningsCount: Math.max(
      0,
      Math.round(toNum(rec.warningsCount ?? rec.warningCount, 0))
    ),
    lastConfidence:
      typeof rec.lastConfidence === "number" ? rec.lastConfidence : null,
    lastCheckedAt:
      typeof rec.lastCheckedAt === "string" ? rec.lastCheckedAt : null,
  };
}

export function mapMeetingAttendanceData(raw: unknown): MeetingAttendanceData {
  const env = toRec(raw) ?? {};
  const data = toRec(env.data) ?? env;
  const rawRecords = Array.isArray(data.records) ? data.records : [];
  return {
    settings: mapAttendanceSettings(data.settings ?? data.attendanceSettings),
    faceRoster: mapFaceRosterList(data.faceRoster),
    records: rawRecords
      .map(mapAttendanceRecord)
      .filter((item): item is AttendanceRecordItem => item !== null),
  };
}

export function mapAttendanceSummary(
  raw: unknown,
  meetingId: string,
  meetingTitle?: string
): MeetingAttendanceSummary | null {
  const rec = toRec(raw);
  if (!rec) return null;
  const totalTracked = Math.max(0, Math.round(toNum(rec.totalTracked, 0)));
  const presentCount = Math.max(0, Math.round(toNum(rec.presentCount, 0)));
  const lateCount = Math.max(0, Math.round(toNum(rec.lateCount, 0)));
  const absentCount = Math.max(0, Math.round(toNum(rec.absentCount, 0)));
  const totalAlerts = Math.max(0, Math.round(toNum(rec.totalAlerts, 0)));
  if (
    totalTracked === 0 &&
    presentCount === 0 &&
    lateCount === 0 &&
    absentCount === 0 &&
    totalAlerts === 0
  ) {
    return null;
  }
  return {
    meetingId,
    meetingTitle,
    totalTracked,
    presentCount,
    lateCount,
    absentCount,
    totalAlerts,
  };
}
