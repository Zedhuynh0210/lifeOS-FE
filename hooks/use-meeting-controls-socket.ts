"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { asRecord, asString, extractMeetingId } from "@/hooks/queries/meeting-socket-helpers";
import { getMeetingDetailQueryKey } from "@/hooks/queries/use-meeting-room-query";
import { MEETINGS_QUERY_KEY } from "@/hooks/queries/use-meetings-query";
import { mapMeetingControls } from "@/services/meeting-mappers";
import { mapApiSocialUser } from "@/services/social-user-mappers";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";
import type { MeetingItem } from "@/types/meeting";
import type { ApiSocialUser } from "@/types/social";

function extractIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (typeof entry === "string") return entry.trim();
      const rec = asRecord(entry);
      return asString(rec?._id) || asString(rec?.id);
    })
    .filter(Boolean);
}

function extractUserId(raw: unknown): string {
  if (typeof raw === "string") return raw.trim();
  const rec = asRecord(raw);
  return asString(rec?._id) || asString(rec?.id);
}

function extractUserName(raw: unknown, fallback = "Participant"): string {
  const rec = asRecord(raw);
  return asString(rec?.name) || asString(rec?.fullName) || fallback;
}

export function useMeetingControlsSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { user } = useAuthStore();
  const currentUserId = user?._id;

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socket = connectNotificationSocket(token);

    const handleControlAction = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId || !currentUserId) return;

      const targetIds = extractIdList(rec.targetUserIds);
      if (!targetIds.includes(currentUserId)) return;

      const muteAudio = Boolean(rec.muteAudio);
      const muteVideo = Boolean(rec.muteVideo);
      if (!muteAudio && !muteVideo) return;

      meetingRealtimeStore.emitControlAction({
        meetingId,
        muteAudio,
        muteVideo,
      });

      const msg =
        muteAudio && muteVideo
          ? "The Host muted your microphone and turned off your camera."
          : muteVideo
            ? "The Host turned off your camera."
            : "The Host muted your microphone.";
      toast.warning(msg);
    };

    const handleParticipantKicked = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const kickedId = extractUserId(rec.kickedUser ?? rec.targetUserId);
      const reason = asString(rec.reason) || undefined;
      const banFromRejoin = Boolean(rec.banFromRejoin);
      const byHostName = extractUserName(rec.byHost, "Host");

      if (kickedId) {
        queryClient.setQueryData<MeetingItem | undefined>(
          getMeetingDetailQueryKey(meetingId),
          (prev) =>
            prev
              ? {
                  ...prev,
                  participants: prev.participants.map((p) =>
                    p.userId === kickedId
                      ? { ...p, isKicked: true, isHandRaised: false }
                      : p
                  ),
                }
              : prev
        );
      }
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });

      if (currentUserId && kickedId === currentUserId) {
        meetingRealtimeStore.notifyKicked({
          meetingId,
          reason,
          banFromRejoin,
          byHostName,
        });
        toast.error(
          reason
            ? `You were removed from the meeting: ${reason}`
            : "You have been removed from this meeting by the Host."
        );
      }
    };

    const handleControlsUpdated = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId || !rec.controls) return;

      const nextControls = mapMeetingControls(rec.controls);
      meetingRealtimeStore.updateSessionMeta(meetingId, {
        controls: nextControls,
      });

      queryClient.setQueryData<MeetingItem | undefined>(
        getMeetingDetailQueryKey(meetingId),
        (prev) => (prev ? { ...prev, controls: nextControls } : prev)
      );
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    };

    const handleSpotlightUpdated = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const rawPinned = rec.pinnedUser ?? rec.pinnedUserId ?? null;
      const pinnedUser =
        rawPinned && typeof rawPinned === "object"
          ? (mapApiSocialUser(rawPinned as ApiSocialUser) ?? null)
          : null;
      const pinnedUserId =
        pinnedUser?.id ||
        (typeof rawPinned === "string" && rawPinned.trim()
          ? rawPinned.trim()
          : null);

      const currentSession = meetingRealtimeStore.getSnapshot().activeSession;
      if (currentSession?.meetingId === meetingId && currentSession.controls) {
        meetingRealtimeStore.updateSessionMeta(meetingId, {
          controls: {
            ...currentSession.controls,
            pinnedUserId,
            pinnedUser,
          },
        });
      }

      queryClient.setQueryData<MeetingItem | undefined>(
        getMeetingDetailQueryKey(meetingId),
        (prev) =>
          prev
            ? {
                ...prev,
                controls: {
                  ...prev.controls,
                  pinnedUserId,
                  pinnedUser,
                },
              }
            : prev
      );
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    };

    const handleHandUpdated = (payload?: unknown) => {
      const rec = asRecord(payload);
      const meetingId = extractMeetingId(payload);
      if (!rec || !meetingId) return;

      const userId = extractUserId(rec.user ?? rec.userId);
      const userName = extractUserName(rec.user, "A participant");
      const isHandRaised = Boolean(rec.isHandRaised);
      const handRaisedAt =
        typeof rec.handRaisedAt === "string" ? rec.handRaisedAt : null;

      let viewerIsHost = false;
      const currentSession = meetingRealtimeStore.getSnapshot().activeSession;
      if (currentSession?.meetingId === meetingId && currentSession.isHost) {
        viewerIsHost = true;
      }

      queryClient.setQueryData<MeetingItem | undefined>(
        getMeetingDetailQueryKey(meetingId),
        (prev) => {
          if (!prev) return prev;
          if (currentUserId && prev.hostId === currentUserId) {
            viewerIsHost = true;
          }
          return {
            ...prev,
            participants: prev.participants.map((p) =>
              p.userId === userId ? { ...p, isHandRaised, handRaisedAt } : p
            ),
          };
        }
      );

      if (isHandRaised && viewerIsHost && userId && userId !== currentUserId) {
        toast.info(`✋ ${userName} raised their hand`);
      }
    };

    socket.on("meeting:control_action", handleControlAction);
    socket.on("meeting:participant_kicked", handleParticipantKicked);
    socket.on("meeting:controls_updated", handleControlsUpdated);
    socket.on("meeting:spotlight_updated", handleSpotlightUpdated);
    socket.on("meeting:hand_updated", handleHandUpdated);

    return () => {
      socket.off("meeting:control_action", handleControlAction);
      socket.off("meeting:participant_kicked", handleParticipantKicked);
      socket.off("meeting:controls_updated", handleControlsUpdated);
      socket.off("meeting:spotlight_updated", handleSpotlightUpdated);
      socket.off("meeting:hand_updated", handleHandUpdated);
    };
  }, [queryClient, pathname, currentUserId]);
}
