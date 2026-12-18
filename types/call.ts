import type { ApiSocialUser, SocialUserSummary } from "@/types/social";

export type CallType = "AUDIO" | "VIDEO";

export type CallSessionStatus =
  | "RINGING"
  | "ACTIVE"
  | "ONGOING"
  | "ENDED"
  | "MISSED"
  | "REJECTED"
  | "CANCELLED";

export interface CallLiveKitCredentials {
  url: string;
  token: string;
  roomName: string;
}

export interface ApiCallSession {
  _id?: string;
  id?: string;
  conversationId?: string;
  callType?: string;
  status?: string;
  caller?: ApiSocialUser | string;
  initiator?: ApiSocialUser | string;
  startedAt?: string;
  connectedAt?: string;
  endedAt?: string;
  durationSeconds?: number;
}

export interface CallSessionItem {
  id: string;
  conversationId: string;
  callType: CallType;
  status: CallSessionStatus;
  caller?: SocialUserSummary;
  startedAt?: string;
  connectedAt?: string;
  durationSeconds?: number;
}

export interface StartOrJoinCallResult {
  callSession: CallSessionItem;
  livekit: CallLiveKitCredentials;
  joinedExisting?: boolean;
  busyUserIds?: string[];
}

export interface IncomingCallData {
  callId: string;
  conversationId: string;
  conversationName?: string;
  callType: CallType;
  caller: SocialUserSummary;
}

export interface ActiveCallSessionState {
  callId: string;
  conversationId: string;
  conversationName: string;
  peerAvatar?: string;
  callType: CallType;
  uiStatus: "RINGING" | "CONNECTED" | "BUSY";
  statusNotice?: string | null;
  connectedAtMs: number | null;
  livekit: CallLiveKitCredentials;
  isCaller: boolean;
}

export interface CallIncomingSocketPayload {
  callId?: string;
  _id?: string;
  conversationId?: string;
  conversationName?: string;
  callType?: string;
  caller?: ApiSocialUser;
}

export interface CallStatusSocketPayload {
  callId?: string;
  _id?: string;
  conversationId?: string;
  status?: string;
  acceptedBy?: ApiSocialUser | string;
  rejectedBy?: ApiSocialUser | string;
  endedBy?: ApiSocialUser | string;
  reason?: string;
  durationSeconds?: number;
}

export interface CallBusySocketPayload {
  callId?: string;
  conversationId?: string;
  busyUserIds?: string[];
  message?: string;
}

export interface MessageCallInfo {
  callType: CallType;
  callStatus: CallSessionStatus;
  durationSeconds?: number;
}
