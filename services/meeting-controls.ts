import apiClient from "@/lib/axios";
import { mapMeetingControls } from "@/services/meeting-mappers";
import type {
  KickMeetingParticipantPayload,
  MeetingControlMutationResult,
  MuteMeetingParticipantPayload,
  PinMeetingParticipantPayload,
  ToggleMeetingHandPayload,
  UpdateMeetingSettingsPayload,
} from "@/types/meeting-controls";

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as UnknownRecord)
    : null;
}

function parseControlResult(raw: unknown): MeetingControlMutationResult {
  const env = asRecord(raw) ?? {};
  if ("success" in env && env.success === false) {
    throw new Error(
      typeof env.message === "string" && env.message
        ? env.message
        : "Meeting control request failed"
    );
  }
  const data = asRecord(env.data);
  const meetingObj = asRecord(data?.meeting);
  const rawControls =
    data?.controls ??
    meetingObj?.controls ??
    (data && "isLocked" in data ? data : null);

  return {
    controls: rawControls ? mapMeetingControls(rawControls) : null,
    message: typeof env.message === "string" ? env.message : undefined,
  };
}

export const meetingControlsService = {
  async muteParticipants(
    meetingId: string,
    payload: MuteMeetingParticipantPayload
  ): Promise<MeetingControlMutationResult> {
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/controls/mute`,
      payload
    );
    return parseControlResult(response.data);
  },

  async kickParticipant(
    meetingId: string,
    payload: KickMeetingParticipantPayload
  ): Promise<MeetingControlMutationResult> {
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/controls/kick`,
      payload
    );
    return parseControlResult(response.data);
  },

  async updateSettings(
    meetingId: string,
    payload: UpdateMeetingSettingsPayload
  ): Promise<MeetingControlMutationResult> {
    const response = await apiClient.patch(
      `meetings/${encodeURIComponent(meetingId)}/controls/settings`,
      payload
    );
    return parseControlResult(response.data);
  },

  async pinParticipant(
    meetingId: string,
    payload: PinMeetingParticipantPayload
  ): Promise<MeetingControlMutationResult> {
    const response = await apiClient.post(
      `meetings/${encodeURIComponent(meetingId)}/controls/pin`,
      payload
    );
    return parseControlResult(response.data);
  },

  async toggleHand(
    meetingId: string,
    payload?: ToggleMeetingHandPayload
  ): Promise<MeetingControlMutationResult> {
    const response = await apiClient.patch(
      `meetings/${encodeURIComponent(meetingId)}/hand`,
      payload ?? {}
    );
    return parseControlResult(response.data);
  },
};
