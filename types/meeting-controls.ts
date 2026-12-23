import type { MeetingControls } from "@/types/meeting";

export interface MuteMeetingParticipantPayload {
  targetUserId?: string;
  muteAll?: boolean;
  muteAudio?: boolean;
  muteVideo?: boolean;
}

export interface KickMeetingParticipantPayload {
  targetUserId: string;
  banFromRejoin?: boolean;
  reason?: string;
}

export type UpdateMeetingSettingsPayload = Partial<
  Pick<
    MeetingControls,
    | "isLocked"
    | "allowMemberMic"
    | "allowMemberCamera"
    | "allowMemberScreenShare"
  >
>;

export interface PinMeetingParticipantPayload {
  targetUserId: string | null;
}

export interface ToggleMeetingHandPayload {
  raised?: boolean;
  targetUserId?: string;
}

export interface MeetingControlMutationResult {
  controls: MeetingControls | null;
  message?: string;
}
