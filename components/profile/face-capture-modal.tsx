"use client";

import { FACE_PHOTO_TYPES } from "@/lib/validation";
import { useRef } from "react";
import {
  AlertCircle,
  Camera,
  Check,
  Loader2,
  RotateCcw,
  ScanFace,
  Upload,
  X,
} from "lucide-react";
import { useWebcamCapture } from "@/hooks/profile/use-webcam-capture";
import type { SubmitFaceProfilePayload } from "@/types/face-profile";

interface FaceCaptureModalProps {
  open: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  onClearError: () => void;
  onClose: () => void;
  onSubmit: (payload: SubmitFaceProfilePayload) => Promise<void>;
}

export default function FaceCaptureModal({
  open,
  isSubmitting,
  submitError,
  onClearError,
  onClose,
  onSubmit,
}: FaceCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const capture = useWebcamCapture(open, videoRef);

  if (!open) return null;

  const activeError = submitError || capture.cameraError;
  const canSubmit = Boolean(capture.capturedBase64 || capture.selectedFile);

  const handleConfirmSubmit = () => {
    if (capture.capturedBase64) {
      void onSubmit({ imageBase64: capture.capturedBase64 });
    } else if (capture.selectedFile) {
      void onSubmit({ file: capture.selectedFile });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Register Face ID"
      onClick={() => !isSubmitting && onClose()}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <ScanFace className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-zinc-950 dark:text-white">
                Register Face ID
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Look directly at the camera in good, even lighting.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200/70 dark:border-zinc-800">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                onClearError();
                capture.setMode("webcam");
              }}
              className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                capture.mode === "webcam"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Webcam (640×480)</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                onClearError();
                capture.setMode("upload");
              }}
              className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                capture.mode === "upload"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Photo</span>
            </button>
          </div>

          {activeError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{activeError}</span>
            </div>
          )}

          {capture.previewUrl ? (
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950">
              <img
                src={capture.previewUrl}
                alt="Captured face preview"
                className="w-full h-full object-cover"
              />
            </div>
          ) : capture.mode === "webcam" ? (
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950 flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100"
              />
              {!capture.isCameraReady && !capture.cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-zinc-950/80 text-zinc-300">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
                  <span className="text-xs font-semibold">
                    Starting camera...
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="w-44 h-56 rounded-full border-2 border-dashed border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-[4/3] w-full rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/60 hover:border-indigo-500/60 hover:bg-indigo-500/5 transition-colors flex flex-col items-center justify-center gap-2.5 cursor-pointer p-6 text-center"
            >
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Upload className="h-6 w-6" />
              </div>
              <p className="text-xs font-bold text-zinc-900 dark:text-white">
                Click to choose a portrait photo
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Front-facing, clear lighting, JPG/PNG/WebP (max 5 MB)
              </p>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={FACE_PHOTO_TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              onClearError();
              capture.handleFilePick(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            {capture.previewUrl ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  onClearError();
                  capture.handleRetake();
                }}
                className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake / Pick Another</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            {capture.mode === "webcam" && !capture.previewUrl ? (
              <button
                type="button"
                disabled={!capture.isCameraReady || isSubmitting}
                onClick={() => {
                  onClearError();
                  capture.handleCapturePhoto();
                }}
                className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Camera className="h-4 w-4" />
                <span>Capture Photo</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!canSubmit || isSubmitting}
                onClick={handleConfirmSubmit}
                className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>{isSubmitting ? "Verifying Face..." : "Submit Photo"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
