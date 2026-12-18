"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCallActions } from "@/hooks/use-call-actions";
import { useCallStore } from "@/hooks/use-call-store";
import { formatCallDuration } from "@/lib/call-format";
import {
  installCallAudioUnlock,
  startIncomingRingtone,
  startOutgoingRingbackTone,
} from "@/lib/call-ringtone";
import { callStore } from "@/store/call-store";

export function useGlobalCallOverlay() {
  const { incomingCall, activeCall } = useCallStore();
  const { isBusy, acceptIncomingCall, rejectIncomingCall, endActiveCall } =
    useCallActions();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const endingCallIdRef = useRef<string | null>(null);

  useEffect(() => {
    return installCallAudioUnlock();
  }, []);

  const incomingCallId = incomingCall?.callId ?? null;
  const hasActiveCall = Boolean(activeCall);
  useEffect(() => {
    if (!incomingCallId || hasActiveCall) return;
    const stopRingtone = startIncomingRingtone();
    return () => {
      stopRingtone();
    };
  }, [incomingCallId, hasActiveCall]);

  const isOutgoingRinging = Boolean(
    activeCall && activeCall.isCaller && activeCall.uiStatus === "RINGING"
  );
  const outgoingCallId = activeCall?.callId ?? null;
  useEffect(() => {
    if (!isOutgoingRinging || !outgoingCallId) return;
    const stopRingback = startOutgoingRingbackTone();
    return () => {
      stopRingback();
    };
  }, [isOutgoingRinging, outgoingCallId]);

  const connectedAtMs = activeCall?.connectedAtMs ?? null;
  useEffect(() => {
    if (!connectedAtMs) return;
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [connectedAtMs]);

  const elapsedSeconds = connectedAtMs
    ? Math.max(0, Math.floor((nowMs - connectedAtMs) / 1000))
    : 0;
  const elapsedLabel = formatCallDuration(elapsedSeconds);

  const handleEndCall = useCallback(async () => {
    const current = callStore.getSnapshot().activeCall;
    if (!current) return;
    if (endingCallIdRef.current === current.callId) return;
    endingCallIdRef.current = current.callId;
    try {
      await endActiveCall();
    } finally {
      if (endingCallIdRef.current === current.callId) {
        endingCallIdRef.current = null;
      }
    }
  }, [endActiveCall]);

  const handleRoomDisconnected = useCallback(() => {
    const current = callStore.getSnapshot().activeCall;
    if (!current) return;
    if (current.uiStatus === "BUSY") {
      callStore.clearActiveCall(current.callId);
      return;
    }
    if (endingCallIdRef.current === current.callId) return;
    void handleEndCall();
  }, [handleEndCall]);

  const handleRemoteJoined = useCallback(() => {
    const current = callStore.getSnapshot().activeCall;
    if (!current || current.uiStatus === "CONNECTED") return;
    callStore.markActiveCallConnected(current.callId);
  }, []);

  return {
    incomingCall,
    activeCall,
    isBusy,
    elapsedLabel,
    acceptIncomingCall,
    rejectIncomingCall,
    handleEndCall,
    handleRoomDisconnected,
    handleRemoteJoined,
  };
}

export type UseGlobalCallOverlayReturn = ReturnType<typeof useGlobalCallOverlay>;
