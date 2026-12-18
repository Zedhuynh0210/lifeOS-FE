"use client";

import { LiveKitRoom } from "@livekit/components-react";
import AudioCallStage from "@/components/call/audio-call-stage";
import IncomingCallModal from "@/components/call/incoming-call-modal";
import VideoCallStage from "@/components/call/video-call-stage";
import { useGlobalCallOverlay } from "@/hooks/use-global-call-overlay";

export default function GlobalCallOverlay() {
  const {
    incomingCall,
    activeCall,
    isBusy,
    elapsedLabel,
    acceptIncomingCall,
    rejectIncomingCall,
    handleEndCall,
    handleRoomDisconnected,
    handleRemoteJoined,
  } = useGlobalCallOverlay();

  return (
    <>
      {incomingCall && !activeCall && (
        <IncomingCallModal
          incomingCall={incomingCall}
          isBusy={isBusy}
          onAccept={() => void acceptIncomingCall()}
          onReject={() => void rejectIncomingCall()}
        />
      )}

      {activeCall && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Active call"
          className="fixed inset-0 z-[115] flex items-center justify-center bg-zinc-950/85 backdrop-blur-md p-3 sm:p-6"
        >
          <LiveKitRoom
            key={activeCall.callId}
            serverUrl={activeCall.livekit.url}
            token={activeCall.livekit.token}
            connect={true}
            audio={true}
            video={activeCall.callType === "VIDEO"}
            data-lk-theme="default"
            onDisconnected={handleRoomDisconnected}
            className="w-full h-full flex items-center justify-center"
          >
            {activeCall.callType === "VIDEO" ? (
              <VideoCallStage
                activeCall={activeCall}
                elapsedLabel={elapsedLabel}
                onEndCall={() => void handleEndCall()}
                onRemoteJoined={handleRemoteJoined}
              />
            ) : (
              <AudioCallStage
                activeCall={activeCall}
                elapsedLabel={elapsedLabel}
                onEndCall={() => void handleEndCall()}
                onRemoteJoined={handleRemoteJoined}
              />
            )}
          </LiveKitRoom>
        </div>
      )}
    </>
  );
}
