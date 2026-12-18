import axios from "axios";
import apiClient from "@/lib/axios";
import { normalizeCallStatus, normalizeCallType } from "@/lib/call-format";
import { mapApiSocialUser } from "@/services/social-mappers";
import type {
  ApiCallSession,
  CallLiveKitCredentials,
  CallSessionItem,
  CallType,
  StartOrJoinCallResult,
} from "@/types/call";

interface CallEnvelope<T> {
  success?: boolean;
  message?: string;
  code?: string;
  data?: T;
}

interface StartJoinRawData {
  callSession?: ApiCallSession;
  call?: ApiCallSession;
  livekit?: Partial<CallLiveKitCredentials>;
  activeCallId?: string;
  busyUserIds?: unknown;
}

export function getCallConflictCode(err: unknown): string | null {
  if (!axios.isAxiosError(err) || err.response?.status !== 409) return null;
  const body = err.response.data as CallEnvelope<unknown> | undefined;
  return typeof body?.code === "string" ? body.code : null;
}

function getConflictActiveCallId(err: unknown): string | null {
  if (!axios.isAxiosError(err) || err.response?.status !== 409) return null;
  const body = err.response.data as
    | CallEnvelope<{ activeCallId?: string }>
    | undefined;
  if (body?.code !== "CALL_ALREADY_ACTIVE") return null;
  return typeof body?.data?.activeCallId === "string"
    ? body.data.activeCallId
    : null;
}

function extractBusyUserIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((id) => (typeof id === "string" ? id.trim() : String(id || "")))
    .filter(Boolean);
}

function mapCallSession(
  raw?: ApiCallSession | null,
  fallback?: { conversationId?: string; callType?: CallType; callId?: string }
): CallSessionItem {
  const id = String(raw?._id || raw?.id || fallback?.callId || "");
  return {
    id,
    conversationId: String(
      raw?.conversationId || fallback?.conversationId || ""
    ),
    callType: normalizeCallType(raw?.callType || fallback?.callType),
    status: normalizeCallStatus(raw?.status),
    caller: mapApiSocialUser(raw?.caller ?? raw?.initiator),
    startedAt: raw?.startedAt,
    connectedAt: raw?.connectedAt,
    durationSeconds:
      typeof raw?.durationSeconds === "number"
        ? raw.durationSeconds
        : undefined,
  };
}

function extractLiveKit(
  raw?: Partial<CallLiveKitCredentials>
): CallLiveKitCredentials {
  if (!raw?.url || !raw?.token) {
    throw new Error("Missing LiveKit connection credentials from server.");
  }
  return {
    url: raw.url,
    token: raw.token,
    roomName: raw.roomName || "",
  };
}

export const callService = {
  async startCall(
    conversationId: string,
    callType: CallType
  ): Promise<StartOrJoinCallResult> {
    try {
      const response = await apiClient.post<CallEnvelope<StartJoinRawData>>(
        "calls/start",
        { conversationId, callType }
      );
      const payload = response.data;
      if (payload?.success === false) {
        throw new Error(payload.message || "Failed to start call");
      }

      const raw = payload?.data;
      const callSession = mapCallSession(raw?.callSession ?? raw?.call, {
        conversationId,
        callType,
      });
      const livekit = extractLiveKit(raw?.livekit);
      const busyUserIds = extractBusyUserIds(raw?.busyUserIds);
      return {
        callSession,
        livekit,
        joinedExisting: false,
        busyUserIds: busyUserIds.length > 0 ? busyUserIds : undefined,
      };
    } catch (err: unknown) {
      const activeCallId = getConflictActiveCallId(err);
      if (activeCallId) {
        const joined = await this.joinCall(activeCallId);
        return { ...joined, joinedExisting: true };
      }
      throw err;
    }
  },

  async joinCall(
    callId: string,
    allowActiveRetry = true
  ): Promise<StartOrJoinCallResult> {
    try {
      const response = await apiClient.post<CallEnvelope<StartJoinRawData>>(
        `calls/${encodeURIComponent(callId)}/join`
      );
      const payload = response.data;
      if (payload?.success === false) {
        throw new Error(payload.message || "Failed to join call");
      }

      const raw = payload?.data;
      const callSession = mapCallSession(raw?.callSession ?? raw?.call, {
        callId,
      });
      const livekit = extractLiveKit(raw?.livekit);
      return { callSession, livekit };
    } catch (err: unknown) {
      if (allowActiveRetry) {
        const activeCallId = getConflictActiveCallId(err);
        if (activeCallId && activeCallId !== callId) {
          const joined = await this.joinCall(activeCallId, false);
          return { ...joined, joinedExisting: true };
        }
      }
      throw err;
    }
  },

  async rejectCall(callId: string): Promise<void> {
    const response = await apiClient.post<CallEnvelope<unknown>>(
      `calls/${encodeURIComponent(callId)}/reject`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to reject call");
    }
  },

  async endCall(callId: string): Promise<void> {
    const response = await apiClient.post<CallEnvelope<unknown>>(
      `calls/${encodeURIComponent(callId)}/end`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to end call");
    }
  },

  async getActiveCallByConversation(
    conversationId: string
  ): Promise<CallSessionItem | null> {
    const response = await apiClient.get<CallEnvelope<ApiCallSession | null>>(
      `calls/conversation/${encodeURIComponent(conversationId)}/active`
    );
    const payload = response.data;
    if (payload?.success === false || !payload?.data) return null;
    const mapped = mapCallSession(payload.data, { conversationId });
    return mapped.id ? mapped : null;
  },
};
