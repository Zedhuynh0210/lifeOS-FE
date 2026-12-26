import type {
  FaceRosterEntry,
  MeetingAttendanceSettings,
} from "@/types/meeting-attendance";
import type { SocialUserSummary } from "@/types/social";

export type MeetingStatus = "SCHEDULED" | "ONGOING" | "ENDED" | "CANCELLED";

export type MeetingRoleFilter = "all" | "host" | "member";

export type MeetingInviteStatus = "INVITED" | "ACCEPTED" | "DECLINED";

export interface MeetingControls {
  isLocked: boolean;
  allowMemberMic: boolean;
  allowMemberCamera: boolean;
  allowMemberScreenShare: boolean;
  pinnedUserId: string | null;
  pinnedUser?: SocialUserSummary | null;
}

export interface MeetingParticipant {
  userId: string;
  user: SocialUserSummary;
  role: "HOST" | "MEMBER";
  inviteStatus: MeetingInviteStatus;
  isKicked: boolean;
  kickedAt: string | null;
  isHandRaised: boolean;
  handRaisedAt: string | null;
}

export interface MeetingItem {
  id: string;
  title: string;
  description: string;
  agenda: string;
  scheduledAt: string | null;
  startedAt: string | null;
  endedAt: string | null;
  status: MeetingStatus;
  hostId: string;
  host?: SocialUserSummary;
  conversationId: string | null;
  conversationName?: string;
  controls: MeetingControls;
  attendanceSettings: MeetingAttendanceSettings;
  participants: MeetingParticipant[];
  myInviteStatus: MeetingInviteStatus | null;
  myRole: "HOST" | "MEMBER" | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface MeetingsPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface MeetingsPageResult {
  items: MeetingItem[];
  pagination: MeetingsPagination;
}

export interface GetMeetingsParams {
  status?: MeetingStatus | "";
  role?: MeetingRoleFilter;
  page?: number;
  limit?: number;
}

export interface CreateMeetingPayload {
  title: string;
  description?: string;
  agenda?: string;
  scheduledAt?: string | null;
  memberIds?: string[];
  conversationId?: string | null;
}

export interface UpdateMeetingPayload {
  title?: string;
  description?: string;
  agenda?: string;
  scheduledAt?: string | null;
}

export interface RsvpMeetingPayload {
  inviteStatus: "ACCEPTED" | "DECLINED";
}

export interface InviteParticipantsPayload {
  memberIds: string[];
}

export interface MeetingLiveKitCredentials {
  url: string;
  token: string;
  roomName: string;
}

export interface MeetingRoomJoinResult {
  meeting: MeetingItem | null;
  livekit: MeetingLiveKitCredentials;
  faceRoster?: FaceRosterEntry[];
}
