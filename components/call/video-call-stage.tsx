"use client";

import { useEffect } from "react";
import {
  VideoConference,
  useRemoteParticipants,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { PhoneOff, Video } from "lucide-react";
import type { ActiveCallSessionState } from "@/types/call";

interface VideoCallStageProps {
  activeCall: ActiveCallSessionState;
  elapsedLabel: string;
  onEndCall: () => void;
  onRemoteJoined: () => void;
}

export default function VideoCallStage({
  activeCall,
  elapsedLabel,
  onEndCall,
  onRemoteJoined,
}: VideoCallStageProps) {
  const remoteParticipants = useRemoteParticipants();

  useEffect(() => {
    if (remoteParticipants.length > 0) {
      onRemoteJoined();
    }
  }, [remoteParticipants.length, onRemoteJoined]);

  const isConnected = activeCall.uiStatus === "CONNECTED";
  const isBusy = activeCall.uiStatus === "BUSY";

  return (
    <div className="w-full h-full max-w-6xl max-h-[90vh] rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 text-white shadow-2xl flex flex-col">
      <div className="px-4 sm:px-5 py-3 bg-zinc-900/95 border-b border-zinc-800 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
            <Video className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate">
              {activeCall.conversationName}
            </h3>
            <p
              className={`text-[11px] font-medium tabular-nums ${
                isBusy ? "text-rose-400 font-semibold" : "text-zinc-400"
              }`}
            >
              {isBusy
                ? activeCall.statusNotice || "The user is busy"
                : isConnected
                  ? `In call · ${elapsedLabel}`
                  : "Ringing..."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEndCall}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <PhoneOff className="h-3.5 w-3.5" />
          <span>End Call</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 relative">
        <VideoConference />
      </div>
    </div>
  );
}
