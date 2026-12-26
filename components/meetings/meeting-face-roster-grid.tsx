"use client";

import { ZoomIn } from "lucide-react";
import type { FaceProfileStatus } from "@/types/face-profile";
import type { FaceRosterEntry } from "@/types/meeting-attendance";

const FACE_STATUS_STYLE: Record<FaceProfileStatus, string> = {
  APPROVED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  REJECTED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  NONE: "bg-zinc-800 text-zinc-400 border-zinc-700",
};

interface MeetingFaceRosterGridProps {
  roster: FaceRosterEntry[];
  onPreviewPhoto: (url: string, name: string) => void;
}

export default function MeetingFaceRosterGrid({
  roster,
  onPreviewPhoto,
}: MeetingFaceRosterGridProps) {
  if (roster.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
        Verified Face Roster ({roster.length})
      </p>
      <div className="grid grid-cols-2 gap-2">
        {roster.map((member) => (
          <div
            key={member.userId}
            className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-2 space-y-1.5"
          >
            {member.facePhotoUrl ? (
              <button
                type="button"
                onClick={() => onPreviewPhoto(member.facePhotoUrl!, member.name)}
                className="group relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-zinc-900 cursor-pointer block"
              >
                <img
                  src={member.facePhotoUrl}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </button>
            ) : (
              <div className="w-full aspect-[4/3] rounded-lg bg-zinc-900 border border-dashed border-zinc-800 flex items-center justify-center text-[10px] text-zinc-500">
                No photo
              </div>
            )}
            <p className="text-[11px] font-bold text-white truncate">
              {member.name}
            </p>
            <span
              className={`inline-block px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase ${FACE_STATUS_STYLE[member.faceStatus]}`}
            >
              {member.faceStatus}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
