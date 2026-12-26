import apiClient from "@/lib/axios";
import {
  mapAttendanceSummary,
  mapFaceRosterList,
} from "@/services/meeting-attendance-mappers";
import {
  mapApiMeeting,
  mapMeetingsListResponse,
} from "@/services/meeting-mappers";
import type { MeetingAttendanceSummary } from "@/types/meeting-attendance";
import type {
  CreateMeetingPayload,
  GetMeetingsParams,
  InviteParticipantsPayload,
  MeetingItem,
  MeetingLiveKitCredentials,
  MeetingRoomJoinResult,
  MeetingsPageResult,
  RsvpMeetingPayload,
  UpdateMeetingPayload,
} from "@/types/meeting";

interface RawEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

function extractMeetingRoomResult(
  rawData: unknown,
  currentUserId?: string
): MeetingRoomJoinResult {
  const rec =
    rawData && typeof rawData === "object"
      ? (rawData as Record<string, unknown>)
      : {};
  const lk =
    rec.livekit && typeof rec.livekit === "object"
      ? (rec.livekit as Partial<MeetingLiveKitCredentials>)
      : {};

  if (!lk.url || !lk.token) {
    throw new Error("Missing LiveKit room credentials from server.");
  }

  return {
    meeting: rec.meeting ? mapApiMeeting(rec.meeting, currentUserId) : null,
    livekit: {
      url: lk.url,
      token: lk.token,
      roomName: lk.roomName || "",
    },
    faceRoster: mapFaceRosterList(rec.faceRoster),
  };
}

export const meetingService = {
  async getMeetings(
    params: GetMeetingsParams = {},
    currentUserId?: string
  ): Promise<MeetingsPageResult> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const queryParams: Record<string, string | number> = {
      role: params.role || "all",
      page,
      limit,
    };
    if (params.status) {
      queryParams.status = params.status;
    }

    const response = await apiClient.get<RawEnvelope<unknown>>("meetings", {
      params: queryParams,
    });
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to load meetings");
    }

    return mapMeetingsListResponse(payload, page, limit, currentUserId);
  },

  async createMeeting(
    body: CreateMeetingPayload,
    currentUserId?: string
  ): Promise<MeetingItem | null> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      "meetings",
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to create meeting");
    }
    return mapApiMeeting(payload?.data ?? payload, currentUserId);
  },

  async updateMeeting(
    id: string,
    body: UpdateMeetingPayload,
    currentUserId?: string
  ): Promise<MeetingItem | null> {
    const response = await apiClient.put<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}`,
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to update meeting");
    }
    return mapApiMeeting(payload?.data ?? payload, currentUserId);
  },

  async rsvpMeeting(
    id: string,
    body: RsvpMeetingPayload,
    currentUserId?: string
  ): Promise<MeetingItem | null> {
    const response = await apiClient.patch<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}/rsvp`,
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to respond to invitation");
    }
    return mapApiMeeting(payload?.data ?? payload, currentUserId);
  },

  async inviteParticipants(
    id: string,
    body: InviteParticipantsPayload,
    currentUserId?: string
  ): Promise<MeetingItem | null> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}/participants`,
      body
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to invite participants");
    }
    return mapApiMeeting(payload?.data ?? payload, currentUserId);
  },

  async cancelMeeting(id: string): Promise<void> {
    const response = await apiClient.delete<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to cancel meeting");
    }
  },

  async getMeetingById(
    id: string,
    currentUserId?: string
  ): Promise<MeetingItem> {
    const response = await apiClient.get<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}`
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to load meeting details");
    }
    const mapped = mapApiMeeting(payload?.data ?? payload, currentUserId);
    if (!mapped) {
      throw new Error("Meeting not found");
    }
    return mapped;
  },

  async startMeeting(
    id: string,
    currentUserId?: string
  ): Promise<MeetingRoomJoinResult> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}/start`
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to start meeting");
    }
    return extractMeetingRoomResult(payload?.data ?? payload, currentUserId);
  },

  async joinMeeting(
    id: string,
    currentUserId?: string
  ): Promise<MeetingRoomJoinResult> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}/join`
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to join meeting");
    }
    return extractMeetingRoomResult(payload?.data ?? payload, currentUserId);
  },

  async leaveMeeting(id: string): Promise<void> {
    const response = await apiClient.post<RawEnvelope<unknown>>(
      `meetings/${encodeURIComponent(id)}/leave`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to leave meeting");
    }
  },

  async endMeeting(id: string): Promise<MeetingAttendanceSummary | null> {
    const response = await apiClient.post<RawEnvelope<Record<string, unknown>>>(
      `meetings/${encodeURIComponent(id)}/end`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to end meeting");
    }
    const data = response.data?.data;
    const rawSummary =
      data && typeof data === "object"
        ? (data.attendanceSummary ?? null)
        : null;
    const title =
      data && typeof data === "object" && typeof data.title === "string"
        ? data.title
        : undefined;
    return mapAttendanceSummary(rawSummary, id, title);
  },
};
