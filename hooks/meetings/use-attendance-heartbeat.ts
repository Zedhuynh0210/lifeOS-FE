"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLocalParticipant } from "@livekit/components-react";
import { Track, type LocalTrack } from "livekit-client";
import { meetingAttendanceService } from "@/services/meeting-attendance";

const INITIAL_DELAY_MS = 5000;
const HEARTBEAT_INTERVAL_MS = 45000;
const SNAPSHOT_WIDTH = 320;
const SNAPSHOT_HEIGHT = 240;

interface UseAttendanceHeartbeatOptions {
  meetingId: string;
  isHost: boolean;
  isEnabled: boolean;
}

function captureFrameBase64(video: HTMLVideoElement): string | null {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = SNAPSHOT_WIDTH;
  canvas.height = SNAPSHOT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const srcRatio = video.videoWidth / video.videoHeight;
  const dstRatio = SNAPSHOT_WIDTH / SNAPSHOT_HEIGHT;
  let sx = 0;
  let sy = 0;
  let sw = video.videoWidth;
  let sh = video.videoHeight;
  if (srcRatio > dstRatio) {
    sw = video.videoHeight * dstRatio;
    sx = (video.videoWidth - sw) / 2;
  } else {
    sh = video.videoWidth / dstRatio;
    sy = (video.videoHeight - sh) / 2;
  }

  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, SNAPSHOT_WIDTH, SNAPSHOT_HEIGHT);
  return canvas.toDataURL("image/jpeg", 0.7);
}

export function useAttendanceHeartbeat({
  meetingId,
  isHost,
  isEnabled,
}: UseAttendanceHeartbeatOptions) {
  const { localParticipant, isCameraEnabled, cameraTrack } =
    useLocalParticipant();
  const offscreenVideoRef = useRef<HTMLVideoElement | null>(null);
  const cameraEnabledRef = useRef(isCameraEnabled);
  const inFlightRef = useRef(false);

  useEffect(() => {
    cameraEnabledRef.current = isCameraEnabled;
  }, [isCameraEnabled]);

  const shouldRun = Boolean(meetingId && !isHost && isEnabled);

  // Attach LiveKit local camera track to an offscreen <video> so 320x240 snapshots work even when minimized
  useEffect(() => {
    if (!shouldRun) return;

    const publication =
      cameraTrack ?? localParticipant.getTrackPublication(Track.Source.Camera);
    const track = publication?.track as LocalTrack | undefined;

    if (!isCameraEnabled || !track) {
      if (offscreenVideoRef.current) {
        offscreenVideoRef.current.srcObject = null;
      }
      return;
    }

    const videoEl = offscreenVideoRef.current ?? document.createElement("video");
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.autoplay = true;
    offscreenVideoRef.current = videoEl;

    track.attach(videoEl);
    void videoEl.play().catch(() => {});

    return () => {
      track.detach(videoEl);
    };
  }, [shouldRun, isCameraEnabled, cameraTrack, localParticipant]);

  const sendTick = useCallback(async () => {
    if (!shouldRun || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      if (cameraEnabledRef.current) {
        const video =
          offscreenVideoRef.current ??
          (document.querySelector(
            '[data-lk-local-participant="true"] video'
          ) as HTMLVideoElement | null);
        const imageBase64 = video ? captureFrameBase64(video) : null;
        if (imageBase64) {
          await meetingAttendanceService.sendHeartbeat(meetingId, {
            cameraOff: false,
            imageBase64,
          });
          return;
        }
      }
      await meetingAttendanceService.sendHeartbeat(meetingId, {
        cameraOff: true,
      });
    } catch {
      // Heartbeat failures are non-blocking and retried on the next interval
    } finally {
      inFlightRef.current = false;
    }
  }, [meetingId, shouldRun]);

  useEffect(() => {
    if (!shouldRun) return;

    const initialTimer = window.setTimeout(() => {
      void sendTick();
    }, INITIAL_DELAY_MS);

    const intervalId = window.setInterval(() => {
      void sendTick();
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, [shouldRun, sendTick]);
}
