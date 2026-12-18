"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import {
  ACTIVE_CALL_QUERY_KEY,
  getActiveCallQueryKey,
} from "@/hooks/queries/use-call-query";
import {
  CONVERSATIONS_QUERY_KEY,
  getChatMessagesQueryKey,
} from "@/hooks/queries/social-query-keys";
import { mapApiSocialUser } from "@/services/social-mappers";
import { callStore } from "@/store/call-store";
import type {
  CallIncomingSocketPayload,
  CallStatusSocketPayload,
  CallType,
} from "@/types/call";

export function useCallSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { user } = useAuthStore();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      callStore.clearAll();
      return;
    }

    const socket = connectNotificationSocket(token);
    const currentUserId = user?._id;

    const invalidateCallRelated = (conversationId?: string) => {
      if (conversationId) {
        queryClient.invalidateQueries({
          queryKey: getActiveCallQueryKey(conversationId),
        });
        queryClient.invalidateQueries({
          queryKey: getChatMessagesQueryKey(conversationId),
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ACTIVE_CALL_QUERY_KEY });
      }
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    };

    const handleCallIncoming = (payload?: CallIncomingSocketPayload) => {
      const callId = String(payload?.callId || payload?._id || "");
      const conversationId = String(payload?.conversationId || "");
      if (!callId || !conversationId) return;

      const caller = mapApiSocialUser(payload?.caller) ?? {
        id: "unknown",
        name: payload?.conversationName || "Someone",
      };
      if (currentUserId && caller.id === currentUserId) return;

      const callType: CallType =
        (payload?.callType || "").toUpperCase() === "VIDEO"
          ? "VIDEO"
          : "AUDIO";

      callStore.setIncomingCall({
        callId,
        conversationId,
        conversationName: payload?.conversationName || caller.name,
        callType,
        caller,
      });

      queryClient.invalidateQueries({
        queryKey: getActiveCallQueryKey(conversationId),
      });
    };

    const handleCallAccepted = (payload?: CallStatusSocketPayload) => {
      const callId = String(payload?.callId || payload?._id || "") || undefined;
      callStore.markActiveCallConnected(callId);
      if (payload?.conversationId) {
        queryClient.invalidateQueries({
          queryKey: getActiveCallQueryKey(payload.conversationId),
        });
      }
    };

    const handleTerminalEvent = (
      kind: "rejected" | "cancelled" | "missed" | "ended",
      payload?: CallStatusSocketPayload
    ) => {
      const callId = String(payload?.callId || payload?._id || "") || undefined;
      const snapshot = callStore.getSnapshot();
      const matchesIncoming = Boolean(
        snapshot.incomingCall &&
          (!callId || snapshot.incomingCall.callId === callId)
      );
      const matchesActive = Boolean(
        snapshot.activeCall &&
          (!callId || snapshot.activeCall.callId === callId)
      );

      callStore.clearIncomingCall(callId);
      callStore.clearActiveCall(callId);

      if (matchesIncoming || matchesActive) {
        if (kind === "rejected") toast.info("Call was declined");
        else if (kind === "cancelled") toast.info("Call was cancelled");
        else if (kind === "missed") toast.warning("Missed call");
        else toast.info("Call ended");
      }

      invalidateCallRelated(
        payload?.conversationId ||
          snapshot.activeCall?.conversationId ||
          snapshot.incomingCall?.conversationId
      );
    };

    const onRejected = (p?: CallStatusSocketPayload) =>
      handleTerminalEvent("rejected", p);
    const onCancelled = (p?: CallStatusSocketPayload) =>
      handleTerminalEvent("cancelled", p);
    const onMissed = (p?: CallStatusSocketPayload) =>
      handleTerminalEvent("missed", p);
    const onEnded = (p?: CallStatusSocketPayload) =>
      handleTerminalEvent("ended", p);

    socket.on("call:incoming", handleCallIncoming);
    socket.on("call:accepted", handleCallAccepted);
    socket.on("call:rejected", onRejected);
    socket.on("call:cancelled", onCancelled);
    socket.on("call:missed", onMissed);
    socket.on("call:ended", onEnded);

    return () => {
      socket.off("call:incoming", handleCallIncoming);
      socket.off("call:accepted", handleCallAccepted);
      socket.off("call:rejected", onRejected);
      socket.off("call:cancelled", onCancelled);
      socket.off("call:missed", onMissed);
      socket.off("call:ended", onEnded);
    };
  }, [queryClient, pathname, user?._id]);
}
