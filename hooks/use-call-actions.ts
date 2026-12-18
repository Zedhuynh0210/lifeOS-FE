"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { unlockCallAudio } from "@/lib/call-ringtone";
import {
  ACTIVE_CALL_QUERY_KEY,
  getActiveCallQueryKey,
} from "@/hooks/queries/use-call-query";
import {
  CONVERSATIONS_QUERY_KEY,
  getChatMessagesQueryKey,
} from "@/hooks/queries/social-query-keys";
import { callService, getCallConflictCode } from "@/services/call";
import { callStore } from "@/store/call-store";
import type { CallType } from "@/types/call";

interface StartCallMeta {
  conversationId: string;
  conversationName: string;
  peerAvatar?: string;
  isGroup?: boolean;
}

function handleCallConflictOrError(
  err: unknown,
  isGroup: boolean | undefined,
  fallbackMessage: string
) {
  const code = getCallConflictCode(err);
  if (code === "CALLEE_BUSY") {
    callStore.clearActiveCall();
    callStore.clearIncomingCall();
    toast.warning(
      isGroup
        ? "All other members are busy."
        : "The recipient is currently busy on another call."
    );
    return;
  }
  if (code === "CALLER_BUSY") {
    toast.warning(
      "You are currently on another call; please end it before making or joining a new call."
    );
    return;
  }
  toast.error(getApiErrorMessage(err, fallbackMessage));
}

export function useCallActions() {
  const queryClient = useQueryClient();
  const [isBusy, setIsBusy] = useState(false);

  const refreshCallCaches = useCallback(
    (conversationId?: string) => {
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
    },
    [queryClient]
  );

  const startCall = useCallback(
    async (meta: StartCallMeta, callType: CallType) => {
      if (isBusy) return;
      if (callStore.getSnapshot().activeCall) {
        toast.warning(
          "You are currently on another call; please end it before making or joining a new call."
        );
        return;
      }

      unlockCallAudio();
      setIsBusy(true);
      try {
        const result = await callService.startCall(
          meta.conversationId,
          callType
        );
        const isConnected =
          Boolean(result.joinedExisting) ||
          result.callSession.status === "ACTIVE" ||
          result.callSession.status === "ONGOING";

        callStore.setActiveCall({
          callId: result.callSession.id,
          conversationId:
            result.callSession.conversationId || meta.conversationId,
          conversationName: meta.conversationName,
          peerAvatar: meta.peerAvatar,
          callType: result.callSession.callType || callType,
          uiStatus: isConnected ? "CONNECTED" : "RINGING",
          connectedAtMs: isConnected ? Date.now() : null,
          livekit: result.livekit,
          isCaller: !result.joinedExisting,
        });

        if (result.busyUserIds && result.busyUserIds.length > 0) {
          toast.info(
            `${result.busyUserIds.length} member(s) are currently busy on another call`
          );
        }

        refreshCallCaches(meta.conversationId);
      } catch (err: unknown) {
        handleCallConflictOrError(err, meta.isGroup, "Could not start call");
      } finally {
        setIsBusy(false);
      }
    },
    [isBusy, refreshCallCaches]
  );

  const joinActiveCall = useCallback(
    async (
      callId: string,
      meta: StartCallMeta & { callType?: CallType }
    ) => {
      if (isBusy) return;
      setIsBusy(true);
      try {
        const result = await callService.joinCall(callId);
        callStore.clearIncomingCall(callId);
        callStore.setActiveCall({
          callId: result.callSession.id || callId,
          conversationId:
            result.callSession.conversationId || meta.conversationId,
          conversationName: meta.conversationName,
          peerAvatar: meta.peerAvatar,
          callType: result.callSession.callType || meta.callType || "AUDIO",
          uiStatus: "CONNECTED",
          connectedAtMs: Date.now(),
          livekit: result.livekit,
          isCaller: false,
        });
        refreshCallCaches(meta.conversationId);
      } catch (err: unknown) {
        handleCallConflictOrError(err, meta.isGroup, "Could not join call");
      } finally {
        setIsBusy(false);
      }
    },
    [isBusy, refreshCallCaches]
  );

  const acceptIncomingCall = useCallback(async () => {
    const incoming = callStore.getSnapshot().incomingCall;
    if (!incoming) return;
    await joinActiveCall(incoming.callId, {
      conversationId: incoming.conversationId,
      conversationName: incoming.conversationName || incoming.caller.name,
      peerAvatar: incoming.caller.avatar,
      callType: incoming.callType,
    });
  }, [joinActiveCall]);

  const rejectIncomingCall = useCallback(async () => {
    const incoming = callStore.getSnapshot().incomingCall;
    if (!incoming) return;
    callStore.clearIncomingCall(incoming.callId);
    try {
      await callService.rejectCall(incoming.callId);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to decline call"));
    } finally {
      refreshCallCaches(incoming.conversationId);
    }
  }, [refreshCallCaches]);

  const endActiveCall = useCallback(async () => {
    const active = callStore.getSnapshot().activeCall;
    if (!active) return;
    try {
      await callService.endCall(active.callId);
    } catch {
      // Call may have already ended remotely
    } finally {
      callStore.clearActiveCall(active.callId);
      refreshCallCaches(active.conversationId);
    }
  }, [refreshCallCaches]);

  return {
    isBusy,
    startCall,
    joinActiveCall,
    acceptIncomingCall,
    rejectIncomingCall,
    endActiveCall,
  };
}
