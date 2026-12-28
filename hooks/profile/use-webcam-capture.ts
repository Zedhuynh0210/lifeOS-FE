"use client";

import { FACE_PHOTO_TYPES } from "@/lib/validation";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export type FaceCaptureMode = "webcam" | "upload";

const CAPTURE_WIDTH = 640;
const CAPTURE_HEIGHT = 480;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function useWebcamCapture(
  open: boolean,
  videoRef: RefObject<HTMLVideoElement | null>
) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [mode, setMode] = useState<FaceCaptureMode>("webcam");
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);

  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open) {
      setCapturedBase64(null);
      setSelectedFile(null);
      setUploadPreviewUrl(null);
      setCameraError(null);
      setIsCameraReady(false);
    }
  }

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [videoRef]);

  const shouldRunCamera = open && mode === "webcam" && !capturedBase64;

  useEffect(() => {
    if (!shouldRunCamera) {
      stopStream();
      return;
    }

    let cancelled = false;

    const startCamera = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        if (!cancelled) {
          setCameraError(
            "Webcam is not supported in this browser. Please switch to Upload Photo."
          );
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: CAPTURE_WIDTH },
            height: { ideal: CAPTURE_HEIGHT },
            facingMode: "user",
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraError(null);
        setIsCameraReady(true);
      } catch {
        if (!cancelled) {
          setIsCameraReady(false);
          setCameraError(
            "Could not access webcam. Please grant camera permission or switch to Upload Photo."
          );
        }
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [shouldRunCamera, stopStream, videoRef]);

  useEffect(() => {
    return () => {
      if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
    };
  }, [uploadPreviewUrl]);

  const handleModeChange = (nextMode: FaceCaptureMode) => {
    setMode(nextMode);
    setCameraError(null);
    setIsCameraReady(false);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError("Camera feed is not ready yet. Please wait a moment.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = CAPTURE_WIDTH;
    canvas.height = CAPTURE_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const srcRatio = video.videoWidth / video.videoHeight;
    const dstRatio = CAPTURE_WIDTH / CAPTURE_HEIGHT;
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

    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedBase64(dataUrl);
    setSelectedFile(null);
    setIsCameraReady(false);
    stopStream();
  };

  const handleRetake = () => {
    setCapturedBase64(null);
    setSelectedFile(null);
    if (uploadPreviewUrl) {
      URL.revokeObjectURL(uploadPreviewUrl);
      setUploadPreviewUrl(null);
    }
    setCameraError(null);
  };

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    if (!FACE_PHOTO_TYPES.includes(file.type)) {
      setCameraError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setCameraError("Image must be smaller than 5 MB.");
      return;
    }
    setCameraError(null);
    if (uploadPreviewUrl) URL.revokeObjectURL(uploadPreviewUrl);
    setSelectedFile(file);
    setCapturedBase64(null);
    setUploadPreviewUrl(URL.createObjectURL(file));
  };

  return {
    mode,
    setMode: handleModeChange,
    capturedBase64,
    selectedFile,
    previewUrl: mode === "webcam" ? capturedBase64 : uploadPreviewUrl,
    cameraError,
    isCameraReady: shouldRunCamera && isCameraReady,
    handleCapturePhoto,
    handleRetake,
    handleFilePick,
  };
}
