"use client";

import {
  Camera,
  Clock,
  Loader2,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Unlock,
  XCircle,
} from "lucide-react";
import type { FaceProfileData } from "@/types/face-profile";

interface FaceProfileCardProps {
  faceProfile: FaceProfileData;
  isLoading: boolean;
  isFetching: boolean;
  onRefetch: () => void;
  onOpenCapture: () => void;
  onOpenChangeRequest: () => void;
}

export default function FaceProfileCard({
  faceProfile,
  isLoading,
  isFetching,
  onRefetch,
  onOpenCapture,
  onOpenChangeRequest,
}: FaceProfileCardProps) {
  const {
    status,
    facePhotoUrl,
    pendingPhotoUrl,
    canChangeFace,
    changeRequested,
    changeRequestReason,
    rejectionReason,
  } = faceProfile;

  const displayPhoto =
    status === "PENDING"
      ? pendingPhotoUrl || facePhotoUrl
      : status === "APPROVED"
        ? facePhotoUrl
        : status === "REJECTED"
          ? pendingPhotoUrl || facePhotoUrl
          : null;

  return (
    <section className="rounded-3xl bg-white/85 dark:bg-zinc-900/75 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl shadow-zinc-900/[0.04] dark:shadow-black/30 backdrop-blur-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <ScanFace className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-zinc-950 dark:text-white">
              Face ID Attendance
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Anti-cheat biometric profile used for meeting check-in.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isFetching}
          onClick={onRefetch}
          aria-label="Refresh face profile"
          className="h-8 w-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 flex items-center justify-center cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <p className="text-xs font-semibold">Loading Face ID status...</p>
          </div>
        ) : status === "NONE" ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-950/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-bold uppercase tracking-wider">
                Not Registered
              </span>
              <p className="text-sm font-bold text-zinc-900 dark:text-white">
                Register your portrait for AI Face Attendance
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Take a 640×480 webcam photo or upload a clear front-facing portrait.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCapture}
              className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm shrink-0 cursor-pointer transition-colors"
            >
              <Camera className="h-4 w-4" />
              <span>Register Face Photo</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {displayPhoto && (
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 shrink-0 shadow-xs">
                <img
                  src={displayPhoto}
                  alt="Registered Face ID"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex-1 min-w-0 space-y-3">
              {status === "PENDING" && (
                <>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-extrabold">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Pending Admin Approval</span>
                  </span>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    Your portrait has been uploaded and is waiting for an Admin
                    to review and verify. Re-capture is disabled while pending.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="h-9 px-3.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-not-allowed"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Awaiting Review...</span>
                  </button>
                </>
              )}

              {status === "REJECTED" && (
                <>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/12 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-extrabold">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Rejected</span>
                  </span>
                  {rejectionReason && (
                    <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                      <span className="font-bold">Reason: </span>
                      {rejectionReason}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={onOpenCapture}
                    className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Retake / Upload New Photo</span>
                  </button>
                </>
              )}

              {status === "APPROVED" && (
                <>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Verified &amp; Locked</span>
                  </span>

                  {canChangeFace ? (
                    <div className="space-y-2.5">
                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        Admin has unlocked your Face ID. You can now capture or
                        upload a new portrait.
                      </div>
                      <button
                        type="button"
                        onClick={onOpenCapture}
                        className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>Capture New Face Photo</span>
                      </button>
                    </div>
                  ) : changeRequested ? (
                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 space-y-1">
                      <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                        Change request sent — waiting for Admin unlock
                      </p>
                      {changeRequestReason && (
                        <p className="text-[11px] text-amber-700/80 dark:text-amber-200/80">
                          Reason: {changeRequestReason}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Your Face ID is locked for security. Need to update it?
                      </p>
                      <button
                        type="button"
                        onClick={onOpenChangeRequest}
                        className="h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Unlock className="h-3.5 w-3.5 text-amber-500" />
                        <span>Request Face Change</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
