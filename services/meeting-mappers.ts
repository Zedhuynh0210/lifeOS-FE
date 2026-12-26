import { mapAttendanceSettings } from "@/services/meeting-attendance-mappers";
import { mapApiSocialUser } from "@/services/social-user-mappers";
import type {
  MeetingControls,
  MeetingInviteStatus,
  MeetingItem,
  MeetingParticipant,
  MeetingsPageResult,
  MeetingStatus,
} from "@/types/meeting";
import type { ApiSocialUser } from "@/types/social";

type RawRecord = Record<string, unknown>;

function toRec(val: unknown): RawRecord | null {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as RawRecord)
    : null;
}

function toStr(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function toOptIso(val: unknown): string | null {
  return typeof val === "string" && val.trim() ? val.trim() : null;
}

function toCount(val: unknown, fallback = 0): number {
  if (typeof val === "number" && Number.isFinite(val)) {
    return Math.max(0, Math.floor(val));
  }
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    if (Number.isFinite(n)) return Math.max(0, Math.floor(n));
  }
  return fallback;
}

function normalizeStatus(raw: unknown): MeetingStatus {
  const upper = String(raw || "SCHEDULED").toUpperCase();
  if (upper === "ONGOING" || upper === "ACTIVE" || upper === "LIVE") {
    return "ONGOING";
  }
  if (upper === "ENDED" || upper === "COMPLETED") return "ENDED";
  if (upper === "CANCELLED" || upper === "CANCELED") return "CANCELLED";
  return "SCHEDULED";
}

function normalizeInviteStatus(raw: unknown): MeetingInviteStatus {
  const upper = String(raw || "INVITED").toUpperCase();
  if (upper === "ACCEPTED") return "ACCEPTED";
  if (upper === "DECLINED" || upper === "REJECTED") return "DECLINED";
  return "INVITED";
}

export const DEFAULT_MEETING_CONTROLS: MeetingControls = {
  isLocked: false,
  allowMemberMic: true,
  allowMemberCamera: true,
  allowMemberScreenShare: true,
  pinnedUserId: null,
  pinnedUser: null,
};

export function mapMeetingControls(raw: unknown): MeetingControls {
  const rec = toRec(raw);
  if (!rec) return { ...DEFAULT_MEETING_CONTROLS };

  const pinnedRaw = rec.pinnedUserId ?? rec.pinnedUser;
  const pinnedUser =
    pinnedRaw && typeof pinnedRaw === "object"
      ? (mapApiSocialUser(pinnedRaw as ApiSocialUser) ?? null)
      : null;
  const pinnedUserId =
    pinnedUser?.id ||
    (typeof pinnedRaw === "string" && pinnedRaw.trim() ? pinnedRaw.trim() : null);

  return {
    isLocked: Boolean(rec.isLocked),
    allowMemberMic:
      typeof rec.allowMemberMic === "boolean" ? rec.allowMemberMic : true,
    allowMemberCamera:
      typeof rec.allowMemberCamera === "boolean" ? rec.allowMemberCamera : true,
    allowMemberScreenShare:
      typeof rec.allowMemberScreenShare === "boolean"
        ? rec.allowMemberScreenShare
        : true,
    pinnedUserId,
    pinnedUser,
  };
}

function mapParticipant(
  raw: unknown,
  hostId: string
): MeetingParticipant | null {
  const rec = toRec(raw);
  if (!rec) return null;

  const userSource = (rec.user ?? rec.userId ?? rec) as ApiSocialUser | string;
  const mappedUser = mapApiSocialUser(userSource);
  const userId =
    mappedUser?.id ||
    (typeof rec.userId === "string" ? rec.userId : "") ||
    (typeof rec._id === "string" ? rec._id : "");

  if (!userId) return null;

  const rawRole = String(rec.role || "").toUpperCase();
  const role: "HOST" | "MEMBER" =
    rawRole === "HOST" || (hostId && userId === hostId) ? "HOST" : "MEMBER";

  return {
    userId,
    user: mappedUser ?? { id: userId, _id: userId, name: "Member" },
    role,
    inviteStatus:
      role === "HOST"
        ? "ACCEPTED"
        : normalizeInviteStatus(rec.inviteStatus ?? rec.status),
    isKicked: Boolean(rec.isKicked),
    kickedAt: toOptIso(rec.kickedAt),
    isHandRaised: Boolean(rec.isHandRaised),
    handRaisedAt: toOptIso(rec.handRaisedAt),
  };
}

export function mapApiMeeting(
  raw: unknown,
  currentUserId?: string
): MeetingItem | null {
  const rec = toRec(raw);
  if (!rec) return null;

  const id = toStr(rec._id) || toStr(rec.id);
  if (!id) return null;

  const hostObj = mapApiSocialUser(
    (rec.host ?? rec.hostId ?? rec.createdBy) as ApiSocialUser | string | null
  );
  const hostId =
    hostObj?.id ||
    (typeof rec.hostId === "string" ? rec.hostId : "") ||
    (typeof rec.createdBy === "string" ? rec.createdBy : "");

  const rawParticipants = Array.isArray(rec.participants)
    ? rec.participants
    : Array.isArray(rec.members)
      ? rec.members
      : [];

  const participants = rawParticipants
    .map((entry) => mapParticipant(entry, hostId))
    .filter((entry): entry is MeetingParticipant => Boolean(entry));

  const convRec = toRec(rec.conversationId) ?? toRec(rec.conversation);
  const conversationId =
    toStr(convRec?._id) ||
    toStr(convRec?.id) ||
    (typeof rec.conversationId === "string" ? rec.conversationId.trim() : "") ||
    null;

  const myParticipant = currentUserId
    ? participants.find((p) => p.userId === currentUserId)
    : undefined;

  const isHost = Boolean(currentUserId && hostId && currentUserId === hostId);
  const explicitMyInvite = rec.myInviteStatus ?? rec.inviteStatus;
  const myInviteStatus: MeetingInviteStatus | null = isHost
    ? "ACCEPTED"
    : explicitMyInvite
      ? normalizeInviteStatus(explicitMyInvite)
      : (myParticipant?.inviteStatus ?? null);

  const myRole: "HOST" | "MEMBER" | null = isHost
    ? "HOST"
    : myParticipant
      ? myParticipant.role
      : null;

  return {
    id,
    title: toStr(rec.title) || "Untitled Meeting",
    description: toStr(rec.description),
    agenda: toStr(rec.agenda),
    scheduledAt: toOptIso(rec.scheduledAt),
    startedAt: toOptIso(rec.startedAt),
    endedAt: toOptIso(rec.endedAt),
    status: normalizeStatus(rec.status),
    hostId,
    host: hostObj,
    conversationId,
    conversationName: toStr(convRec?.name) || undefined,
    controls: mapMeetingControls(rec.controls),
    attendanceSettings: mapAttendanceSettings(rec.attendanceSettings),
    participants,
    myInviteStatus,
    myRole,
    createdAt: toOptIso(rec.createdAt),
    updatedAt: toOptIso(rec.updatedAt),
  };
}

export function mapMeetingsListResponse(
  rawEnvelope: unknown,
  fallbackPage: number,
  fallbackLimit: number,
  currentUserId?: string
): MeetingsPageResult {
  const env = toRec(rawEnvelope) ?? {};
  const inner = toRec(env.data);
  const rawList = Array.isArray(env.data)
    ? env.data
    : Array.isArray(inner?.items)
      ? inner.items
      : Array.isArray(inner?.meetings)
        ? inner.meetings
        : Array.isArray(inner?.data)
          ? inner.data
          : [];

  const items = rawList
    .map((entry) => mapApiMeeting(entry, currentUserId))
    .filter((entry): entry is MeetingItem => Boolean(entry));

  const rawPag = toRec(env.pagination) ?? toRec(inner?.pagination) ?? {};
  const total = toCount(rawPag.total, items.length);
  const page = Math.max(1, toCount(rawPag.page, fallbackPage));
  const limit = Math.max(1, toCount(rawPag.limit, fallbackLimit));
  const pages = Math.max(
    1,
    toCount(rawPag.pages ?? rawPag.totalPages, Math.ceil(total / limit) || 1)
  );

  return {
    items,
    pagination: { total, page, limit, pages },
  };
}
