"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { invalidateAllTaskQueries } from "@/hooks/queries/kanban-tasks-cache";
import {
  MEETING_TASKS_QUERY_KEY,
  getMeetingTasksQueryKey,
} from "@/hooks/queries/use-meeting-tasks-query";
import { MEETINGS_QUERY_KEY } from "@/hooks/queries/use-meetings-query";
import { meetingRealtimeStore } from "@/store/meeting-realtime-store";

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" ? (v as UnknownRecord) : null;
}

function asString(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function extractMeetingId(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const meetingObj = asRecord(r.meeting);
  const taskObj = asRecord(r.task);
  const taskMeetingObj = asRecord(taskObj?.meetingId);
  return (
    asString(r.meetingId) ||
    asString(meetingObj?._id) ||
    asString(meetingObj?.id) ||
    asString(taskMeetingObj?._id) ||
    asString(taskMeetingObj?.id) ||
    asString(taskObj?.meetingId) ||
    asString(r._id) ||
    asString(r.id)
  );
}

function extractTitle(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const meetingObj = asRecord(r.meeting);
  return asString(r.title) || asString(r.meetingTitle) || asString(meetingObj?.title);
}

function extractActorName(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const userObj =
    asRecord(r.user) ||
    asRecord(r.participant) ||
    asRecord(r.host) ||
    asRecord(r.actor) ||
    asRecord(r.assignedBy);
  return (
    asString(r.userName) ||
    asString(r.participantName) ||
    asString(r.actorName) ||
    asString(userObj?.name) ||
    asString(userObj?.fullName)
  );
}

function extractTaskTitle(payload: unknown): string {
  const r = asRecord(payload);
  if (!r) return "";
  const taskObj = asRecord(r.task);
  return asString(r.taskTitle) || asString(taskObj?.title);
}

function extractMessage(payload: unknown): string {
  const r = asRecord(payload);
  return r ? asString(r.message) : "";
}

export function useMeetingSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socket = connectNotificationSocket(token);

    const invalidateMeetings = () => {
      void queryClient.invalidateQueries({ queryKey: MEETINGS_QUERY_KEY });
    };

    const invalidateTasks = (meetingId: string) => {
      if (meetingId) {
        void queryClient.invalidateQueries({
          queryKey: getMeetingTasksQueryKey(meetingId),
        });
      } else {
        void queryClient.invalidateQueries({
          queryKey: MEETING_TASKS_QUERY_KEY,
        });
      }
      invalidateAllTaskQueries(queryClient, true);
    };

    const handleInvited = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const title = extractTitle(payload) || "a meeting";
      const msg = extractMessage(payload) || `You were invited to "${title}".`;
      invalidateMeetings();
      toast.info(msg, {
        duration: 7000,
        ...(meetingId
          ? {
              action: {
                label: "View",
                onClick: () => router.push(`/meetings/${meetingId}`),
              },
            }
          : {}),
      });
    };

    const handleUpdated = (payload?: unknown) => {
      const title = extractTitle(payload);
      const msg =
        extractMessage(payload) ||
        (title ? `Meeting "${title}" was updated.` : "A meeting was updated.");
      invalidateMeetings();
      toast.info(msg);
    };

    const handleCancelled = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const title = extractTitle(payload);
      const msg =
        extractMessage(payload) ||
        (title
          ? `Meeting "${title}" has been cancelled.`
          : "A meeting has been cancelled.");
      if (meetingId) meetingRealtimeStore.notifyMeetingEnded(meetingId);
      invalidateMeetings();
      toast.warning(msg);
    };

    const handleRsvpUpdated = (payload?: unknown) => {
      const r = asRecord(payload);
      const actor = extractActorName(payload) || "A participant";
      const status = asString(r?.inviteStatus).toLowerCase();
      const title = extractTitle(payload);
      const fallback = status
        ? `${actor} ${status} the invitation${title ? ` for "${title}"` : ""}.`
        : `${actor} updated their RSVP${title ? ` for "${title}"` : ""}.`;
      invalidateMeetings();
      toast.info(extractMessage(payload) || fallback);
    };

    const handleStarted = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const title = extractTitle(payload) || "Meeting";
      const msg =
        extractMessage(payload) || `"${title}" has started!`;
      invalidateMeetings();

      if (
        meetingId &&
        meetingRealtimeStore.getActiveRoomMeetingId() === meetingId
      ) {
        return;
      }

      toast.success(msg, {
        duration: 10000,
        ...(meetingId
          ? {
              action: {
                label: "Join Now",
                onClick: () => router.push(`/meetings/${meetingId}`),
              },
            }
          : {}),
      });
    };

    const handleParticipantJoined = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const actor = extractActorName(payload);
      invalidateMeetings();
      if (
        meetingId &&
        (meetingRealtimeStore.getActiveRoomMeetingId() === meetingId ||
          pathname === `/meetings/${meetingId}`)
      ) {
        const msg =
          extractMessage(payload) ||
          (actor ? `${actor} joined the meeting.` : "");
        if (msg) toast.info(msg);
      }
    };

    const handleParticipantLeft = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const actor = extractActorName(payload);
      invalidateMeetings();
      if (
        meetingId &&
        (meetingRealtimeStore.getActiveRoomMeetingId() === meetingId ||
          pathname === `/meetings/${meetingId}`)
      ) {
        const msg =
          extractMessage(payload) ||
          (actor ? `${actor} left the meeting.` : "");
        if (msg) toast.info(msg);
      }
    };

    const handleEnded = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const title = extractTitle(payload);
      if (meetingId) meetingRealtimeStore.notifyMeetingEnded(meetingId);
      invalidateMeetings();

      if (meetingId && meetingRealtimeStore.consumeEndedLocally(meetingId)) {
        return;
      }

      const msg =
        extractMessage(payload) ||
        (title
          ? `Meeting "${title}" has ended.`
          : "The meeting has ended.");
      toast.info(msg);
    };

    const handleTaskAssigned = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      const taskTitle = extractTaskTitle(payload);
      const msg =
        extractMessage(payload) ||
        (taskTitle
          ? `New meeting task assigned: "${taskTitle}"`
          : "A new meeting task was assigned.");
      invalidateTasks(meetingId);
      toast.info(msg, {
        ...(meetingId && pathname !== `/meetings/${meetingId}`
          ? {
              action: {
                label: "Open",
                onClick: () => router.push(`/meetings/${meetingId}`),
              },
            }
          : {}),
      });
    };

    const handleTaskUpdated = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      invalidateTasks(meetingId);
      const msg = extractMessage(payload);
      if (msg) toast.info(msg);
    };

    const handleTaskDeleted = (payload?: unknown) => {
      const meetingId = extractMeetingId(payload);
      invalidateTasks(meetingId);
      const msg = extractMessage(payload);
      if (msg) toast.info(msg);
    };

    socket.on("meeting:invited", handleInvited);
    socket.on("meeting:updated", handleUpdated);
    socket.on("meeting:cancelled", handleCancelled);
    socket.on("meeting:rsvp_updated", handleRsvpUpdated);
    socket.on("meeting:started", handleStarted);
    socket.on("meeting:participant_joined", handleParticipantJoined);
    socket.on("meeting:participant_left", handleParticipantLeft);
    socket.on("meeting:ended", handleEnded);
    socket.on("meeting:task_assigned", handleTaskAssigned);
    socket.on("meeting:task_updated", handleTaskUpdated);
    socket.on("meeting:task_deleted", handleTaskDeleted);

    return () => {
      socket.off("meeting:invited", handleInvited);
      socket.off("meeting:updated", handleUpdated);
      socket.off("meeting:cancelled", handleCancelled);
      socket.off("meeting:rsvp_updated", handleRsvpUpdated);
      socket.off("meeting:started", handleStarted);
      socket.off("meeting:participant_joined", handleParticipantJoined);
      socket.off("meeting:participant_left", handleParticipantLeft);
      socket.off("meeting:ended", handleEnded);
      socket.off("meeting:task_assigned", handleTaskAssigned);
      socket.off("meeting:task_updated", handleTaskUpdated);
      socket.off("meeting:task_deleted", handleTaskDeleted);
    };
  }, [queryClient, pathname, router]);
}
