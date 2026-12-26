"use client";

import {
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  ShieldCheck,
  Unlock,
  XCircle,
  ZoomIn,
} from "lucide-react";
import type {
  AdminFaceProfileEntry,
  FaceProfileStatus,
} from "@/types/face-profile";

const STATUS_META: Record<
  FaceProfileStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  APPROVED: {
    label: "Approved",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/30",
  },
  NONE: {
    label: "None",
    className:
      "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700",
  },
};

interface AdminFaceProfileCardProps {
  entry: AdminFaceProfileEntry;
  isBusy: boolean;
  onApprove: (entry: AdminFaceProfileEntry) => void;
  onReject: (entry: AdminFaceProfileEntry) => void;
  onToggleAllowChange: (entry: AdminFaceProfileEntry, allow: boolean) => void;
  onPreviewPhoto: (url: string, title: string) => void;
}

export default function AdminFaceProfileCard({
  entry,
  isBusy,
  onApprove,
  onReject,
  onToggleAllowChange,
  onPreviewPhoto,
}: AdminFaceProfileCardProps) {
  const { user, faceProfile } = entry;
  const badge = STATUS_META[faceProfile.status];
  const hasCurrent = Boolean(faceProfile.facePhotoUrl);
  const hasPending = Boolean(faceProfile.pendingPhotoUrl);

  return (
    <article className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs flex flex-col gap-4">
      {/* Header: User Info + Status Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-extrabold text-sm flex items-center justify-center shrink-0">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-zinc-950 dark:text-white truncate">
              {user.name}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {user.email}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wider ${badge.className}`}
          >
            {badge.label}
          </span>
          {faceProfile.changeRequested && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-700 dark:text-violet-300 text-[10px] font-bold">
              <Clock className="h-2.5 w-2.5" />
              <span>Change Requested</span>
            </span>
          )}
          {faceProfile.canChangeFace && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
              <Unlock className="h-2.5 w-2.5" />
              <span>Unlocked</span>
            </span>
          )}
        </div>
      </div>

      {/* Side-by-side Photos */}
      {(hasCurrent || hasPending) && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Current Verified
            </p>
            {faceProfile.facePhotoUrl ? (
              <button
                type="button"
                onClick={() =>
                  onPreviewPhoto(
                    faceProfile.facePhotoUrl!,
                    `${user.name} — Current Verified`
                  )
                }
                className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 cursor-pointer block"
              >
                <img
                  src={faceProfile.facePhotoUrl}
                  alt={`${user.name} verified face`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <ZoomIn className="h-5 w-5" />
                </span>
              </button>
            ) : (
              <div className="w-full aspect-[4/3] rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-center text-[11px] text-zinc-400">
                No verified photo
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              New Pending Photo
            </p>
            {faceProfile.pendingPhotoUrl ? (
              <button
                type="button"
                onClick={() =>
                  onPreviewPhoto(
                    faceProfile.pendingPhotoUrl!,
                    `${user.name} — Pending Review`
                  )
                }
                className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-amber-500/40 bg-zinc-100 dark:bg-zinc-950 cursor-pointer block"
              >
                <img
                  src={faceProfile.pendingPhotoUrl}
                  alt={`${user.name} pending face`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <ZoomIn className="h-5 w-5" />
                </span>
              </button>
            ) : (
              <div className="w-full aspect-[4/3] rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-center text-[11px] text-zinc-400">
                No pending photo
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reasons */}
      {faceProfile.changeRequestReason && (
        <div className="rounded-xl border border-violet-500/25 bg-violet-500/8 px-3 py-2 text-xs text-violet-700 dark:text-violet-300">
          <span className="font-bold">Change Request Reason: </span>
          {faceProfile.changeRequestReason}
        </div>
      )}

      {faceProfile.rejectionReason && faceProfile.status === "REJECTED" && (
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          <span className="font-bold">Rejection Reason: </span>
          {faceProfile.rejectionReason}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
        {faceProfile.status === "PENDING" && (
          <>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onApprove(entry)}
              className="flex-1 h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 transition-colors"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span>Approve</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onReject(entry)}
              className="flex-1 h-9 px-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 transition-colors"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Reject</span>
            </button>
          </>
        )}

        {(faceProfile.status === "APPROVED" || faceProfile.changeRequested) && (
          faceProfile.canChangeFace ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onToggleAllowChange(entry, false)}
              className="w-full h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 transition-colors"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>Lock Face Change</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onToggleAllowChange(entry, true)}
              className="w-full h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 transition-colors"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Unlock className="h-3.5 w-3.5" />
              )}
              <span>Unlock Face Change</span>
            </button>
          )
        )}

        {faceProfile.status === "REJECTED" && !faceProfile.changeRequested && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Waiting for user to resubmit a clearer photo</span>
          </span>
        )}
      </div>
    </article>
  );
}
