"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import {
  useKickMeetingParticipantMutation,
  useMuteMeetingMutation,
  usePinMeetingParticipantMutation,
  useToggleMeetingHandMutation,
  useUpdateMeetingSettingsMutation,
} from "@/hooks/queries/use-meeting-controls-query";
import { useMeetingDetailQuery } from "@/hooks/queries/use-meeting-room-query";
import { DEFAULT_MEETING_CONTROLS } from "@/services/meeting-mappers";
import type { MeetingControls, MeetingParticipant } from "@/types/meeting";
import type { UpdateMeetingSettingsPayload } from "@/types/meeting-controls";

export function useMeetingControls(
  meetingId: string,
  fallbackControls?: MeetingControls
) {
  const { user } = useAuthStore();
  const currentUserId = user?._id;
  const enabled = Boolean(meetingId);

  const detailQuery = useMeetingDetailQuery(meetingId, currentUserId, enabled);
  const meeting = detailQuery.data ?? null;

  const [activeDrawer, setActiveDrawer] = useState<
    "controls" | "attendance" | null
  >(null);
  const [kickTarget, setKickTarget] = useState<MeetingParticipant | null>(null);

  const muteMutation = useMuteMeetingMutation(meetingId);
  const kickMutation = useKickMeetingParticipantMutation(meetingId);
  const settingsMutation = useUpdateMeetingSettingsMutation(meetingId);
  const pinMutation = usePinMeetingParticipantMutation(meetingId);
  const handMutation = useToggleMeetingHandMutation(meetingId);

  const controls =
    meeting?.controls ?? fallbackControls ?? DEFAULT_MEETING_CONTROLS;
  const participants = useMemo(
    () => meeting?.participants ?? [],
    [meeting?.participants]
  );

  const myParticipant = useMemo(
    () => participants.find((p) => p.userId === currentUserId),
    [participants, currentUserId]
  );
  const isMyHandRaised = Boolean(myParticipant?.isHandRaised);
  const raisedHandsCount = useMemo(
    () => participants.filter((p) => p.isHandRaised && !p.isKicked).length,
    [participants]
  );

  const pinnedUserName = useMemo(() => {
    if (!controls.pinnedUserId) return null;
    if (controls.pinnedUser?.name) return controls.pinnedUser.name;
    const match = participants.find((p) => p.userId === controls.pinnedUserId);
    return match?.user.name ?? "Participant";
  }, [controls.pinnedUserId, controls.pinnedUser, participants]);

  const handleMuteAll = async (muteAudio: boolean, muteVideo: boolean) => {
    if (!meetingId || muteMutation.isPending) return;
    try {
      await muteMutation.mutateAsync({ muteAll: true, muteAudio, muteVideo });
      toast.success(
        muteAudio && muteVideo
          ? "Muted all microphones and cameras"
          : muteVideo
            ? "Turned off all member cameras"
            : "Muted all member microphones"
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to mute participants"));
    }
  };

  const handleMuteOne = async (
    participant: MeetingParticipant,
    muteAudio: boolean,
    muteVideo: boolean
  ) => {
    if (!meetingId || muteMutation.isPending) return;
    try {
      await muteMutation.mutateAsync({
        targetUserId: participant.userId,
        muteAll: false,
        muteAudio,
        muteVideo,
      });
      toast.success(
        muteVideo
          ? `Turned off camera for ${participant.user.name}`
          : `Muted ${participant.user.name}`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update participant media"));
    }
  };

  const handleConfirmKick = async (banFromRejoin: boolean, reason: string) => {
    if (!meetingId || !kickTarget || kickMutation.isPending) return;
    const targetName = kickTarget.user.name;
    try {
      await kickMutation.mutateAsync({
        targetUserId: kickTarget.userId,
        banFromRejoin,
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      setKickTarget(null);
      toast.success(`Removed ${targetName} from the meeting`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to remove participant"));
    }
  };

  const handleToggleSetting = async (
    key: keyof UpdateMeetingSettingsPayload
  ) => {
    if (!meetingId || settingsMutation.isPending) return;
    const nextValue = !controls[key];
    try {
      await settingsMutation.mutateAsync({ [key]: nextValue });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update room settings"));
    }
  };

  const handlePinParticipant = async (targetUserId: string | null) => {
    if (!meetingId || pinMutation.isPending) return;
    try {
      await pinMutation.mutateAsync({ targetUserId });
      toast.success(targetUserId ? "Spotlight updated for everyone" : "Spotlight cleared");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update spotlight"));
    }
  };

  const handleToggleMyHand = async () => {
    if (!meetingId || handMutation.isPending) return;
    try {
      await handMutation.mutateAsync({ raised: !isMyHandRaised });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update hand status"));
    }
  };

  const handleLowerParticipantHand = async (participant: MeetingParticipant) => {
    if (!meetingId || handMutation.isPending) return;
    try {
      await handMutation.mutateAsync({
        raised: false,
        targetUserId: participant.userId,
      });
      toast.info(`Lowered hand for ${participant.user.name}`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to lower hand"));
    }
  };

  return {
    currentUserId,
    controls,
    participants,
    isMyHandRaised,
    raisedHandsCount,
    pinnedUserName,
    isDrawerOpen: activeDrawer === "controls",
    isAttendanceDrawerOpen: activeDrawer === "attendance",
    activeDrawer,
    toggleDrawer: () =>
      setActiveDrawer((prev) => (prev === "controls" ? null : "controls")),
    toggleAttendanceDrawer: () =>
      setActiveDrawer((prev) => (prev === "attendance" ? null : "attendance")),
    openAttendanceDrawer: () => setActiveDrawer("attendance"),
    closeDrawer: () => setActiveDrawer(null),
    kickTarget,
    openKickModal: (p: MeetingParticipant) => setKickTarget(p),
    closeKickModal: () => {
      if (!kickMutation.isPending) setKickTarget(null);
    },
    isMuting: muteMutation.isPending,
    isKicking: kickMutation.isPending,
    isUpdatingSettings: settingsMutation.isPending,
    isPinning: pinMutation.isPending,
    isTogglingHand: handMutation.isPending,
    handleMuteAll,
    handleMuteOne,
    handleConfirmKick,
    handleToggleSetting,
    handlePinParticipant,
    handleToggleMyHand,
    handleLowerParticipantHand,
  };
}

export type UseMeetingControlsReturn = ReturnType<typeof useMeetingControls>;
