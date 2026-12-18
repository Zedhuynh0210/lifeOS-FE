"use client";

import { useEffect } from "react";
import {
  RoomAudioRenderer,
  useLocalParticipant,
  useRemoteParticipants,
} from "@livekit/components-react";
import { Mic, MicOff, PhoneOff, Users } from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import type { ActiveCallSessionState } from "@/types/call";

interface AudioCallStageProps {
  activeCall: ActiveCallSessionState;
  elapsedLabel: string;
  onEndCall: () => void;
  onRemoteJoined: () => void;
}

export default function AudioCallStage({
  activeCall,
  elapsedLabel,
  onEndCall,
  onRemoteJoined,
}: AudioCallStageProps) {
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();

  useEffect(() => {
    if (remoteParticipants.length > 0) {
      onRemoteJoined();
    }
  }, [remoteParticipants.length, onRemoteJoined]);

  const toggleMic = () => {
    void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  };

  const isConnected = activeCall.uiStatus === "CONNECTED";
  const isBusy = activeCall.uiStatus === "BUSY";

  return (
    <div className="relative w-full max-w-md rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 text-white shadow-2xl p-8 flex flex-col items-center text-center gap-6">
      <RoomAudioRenderer />

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-zinc-200">
        <span
          className={`h-2 w-2 rounded-full ${
            isBusy
              ? "bg-rose-400"
              : isConnected
                ? "bg-emerald-400"
                : "bg-amber-400 animate-pulse"
          }`}
        />
        <span>
          {isBusy ? "Line Busy" : isConnected ? "Voice Call" : "Calling..."}
        </span>
      </div>

      <div className="relative flex items-center justify-center my-2">
        {!isConnected && !isBusy && (
          <span className="absolute h-28 w-28 rounded-full bg-indigo-500/25 animate-ping" />
        )}
        <div
          className={`relative rounded-full p-1.5 ${
            isBusy
              ? "ring-2 ring-rose-400/70"
              : isConnected
                ? "ring-2 ring-emerald-400/70"
                : "ring-2 ring-indigo-400/50"
          }`}
        >
          <UserAvatar
            name={activeCall.conversationName}
            avatar={activeCall.peerAvatar}
            showPresence={false}
            size="lg"
          />
        </div>
      </div>

      <div className="space-y-1.5 max-w-full">
        <h3 className="text-xl font-extrabold tracking-tight truncate">
          {activeCall.conversationName}
        </h3>
        <p
          className={`text-sm font-medium tabular-nums ${
            isBusy ? "text-rose-400 font-semibold" : "text-zinc-400"
          }`}
        >
          {isBusy
            ? activeCall.statusNotice || "The user is busy"
            : isConnected
              ? elapsedLabel
              : "Ringing..."}
        </p>
        {remoteParticipants.length > 1 && (
          <p className="inline-flex items-center gap-1 text-xs text-zinc-400">
            <Users className="h-3.5 w-3.5" />
            <span>{remoteParticipants.length + 1} participants in call</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-center gap-5 pt-2">
        <button
          type="button"
          onClick={toggleMic}
          aria-label={isMicrophoneEnabled ? "Mute microphone" : "Unmute microphone"}
          title={isMicrophoneEnabled ? "Mute" : "Unmute"}
          className={`h-14 w-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isMicrophoneEnabled
              ? "bg-zinc-800 hover:bg-zinc-700 text-white"
              : "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40 hover:bg-amber-500/30"
          }`}
        >
          {isMicrophoneEnabled ? (
            <Mic className="h-6 w-6" />
          ) : (
            <MicOff className="h-6 w-6" />
          )}
        </button>

        <button
          type="button"
          onClick={onEndCall}
          aria-label="End call"
          title="End call"
          className="h-14 w-14 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
        >
          <PhoneOff className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
