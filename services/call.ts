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
      return { callSession, livekit, joinedExisting: false };
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const body = err.response.data as CallEnvelope<{
          activeCallId?: string;
        }>;
        const activeCallId = body?.data?.activeCallId;
        if (body?.code === "CALL_ALREADY_ACTIVE" && activeCallId) {
          const joined = await this.joinCall(activeCallId);
          return { ...joined, joinedExisting: true };
        }
      }
      throw err;
    }
  },

  async joinCall(callId: string): Promise<StartOrJoinCallResult> {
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
