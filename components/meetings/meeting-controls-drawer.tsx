"use client";

import {
  Hand,
  Lock,
  Mic,
  MicOff,
  Monitor,
  PinOff,
  ShieldCheck,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import MeetingControlParticipantRow from "@/components/meetings/meeting-control-participant-row";
import { formatVnDateTime } from "@/lib/date";
import type { UseMeetingControlsReturn } from "@/hooks/meetings/use-meeting-controls";
import type { UpdateMeetingSettingsPayload } from "@/types/meeting-controls";

interface MeetingControlsDrawerProps {
  isHost: boolean;
  controlsState: UseMeetingControlsReturn;
}

const SETTING_ROWS: Array<{
  key: keyof UpdateMeetingSettingsPayload;
  label: string;
  description: string;
  icon: typeof Lock;
}> = [
  {
    key: "isLocked",
    label: "Lock Room",
    description: "Block new participants from joining",
    icon: Lock,
  },
  {
    key: "allowMemberMic",
    label: "Allow Member Mic",
    description: "Members can unmute their microphone",
    icon: Mic,
  },
  {
    key: "allowMemberCamera",
    label: "Allow Member Camera",
    description: "Members can turn on their video",
    icon: Video,
  },
  {
    key: "allowMemberScreenShare",
    label: "Allow Screen Share",
    description: "Members can share their screen",
    icon: Monitor,
  },
];

export default function MeetingControlsDrawer({
  isHost,
  controlsState,
}: MeetingControlsDrawerProps) {
  const {
    currentUserId,
    controls,
    participants,
    isMuting,
    isUpdatingSettings,
    isPinning,
    isTogglingHand,
    closeDrawer,
    openKickModal,
    handleMuteAll,
    handleMuteOne,
    handleToggleSetting,
    handlePinParticipant,
    handleLowerParticipantHand,
  } = controlsState;

  const activeParticipants = participants.filter((p) => !p.isKicked);

  const raisedHandsQueue = [...activeParticipants]
    .filter((p) => p.isHandRaised)
    .sort((a, b) => {
      const ta = a.handRaisedAt ? Date.parse(a.handRaisedAt) : Number.MAX_SAFE_INTEGER;
      const tb = b.handRaisedAt ? Date.parse(b.handRaisedAt) : Number.MAX_SAFE_INTEGER;
      return (Number.isFinite(ta) ? ta : Number.MAX_SAFE_INTEGER) -
        (Number.isFinite(tb) ? tb : Number.MAX_SAFE_INTEGER);
    });

  const sortedParticipants = [...activeParticipants].sort((a, b) => {
    if (a.isHandRaised !== b.isHandRaised) return a.isHandRaised ? -1 : 1;
    if (a.isHandRaised && b.isHandRaised) {
      const ta = a.handRaisedAt ? Date.parse(a.handRaisedAt) : Number.MAX_SAFE_INTEGER;
      const tb = b.handRaisedAt ? Date.parse(b.handRaisedAt) : Number.MAX_SAFE_INTEGER;
      return ta - tb;
    }
    if (a.role === "HOST" && b.role !== "HOST") return -1;
    if (b.role === "HOST" && a.role !== "HOST") return 1;
    return a.user.name.localeCompare(b.user.name);
  });

  return (
    <aside
      aria-label="Meeting controls and participants"
      className="absolute inset-0 sm:static z-30 w-full sm:w-80 shrink-0 border-l border-zinc-800 bg-zinc-900/95 text-zinc-100 flex flex-col h-full overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-400" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
            {isHost ? "Host Controls & People" : "Participants"}
          </h3>
        </div>
        <button
          type="button"
          onClick={closeDrawer}
          aria-label="Close panel"
          className="h-7 w-7 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
        {isHost && (
          <>
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Quick Actions
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isMuting}
                  onClick={() => void handleMuteAll(true, false)}
                  className="h-9 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-zinc-100 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <MicOff className="h-3.5 w-3.5 text-rose-400" />
                  <span>Mute All</span>
                </button>
                <button
                  type="button"
                  disabled={isMuting}
                  onClick={() => void handleMuteAll(false, true)}
                  className="h-9 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-zinc-100 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <VideoOff className="h-3.5 w-3.5 text-amber-400" />
                  <span>Stop Cams</span>
                </button>
              </div>
              {controls.pinnedUserId && (
                <button
                  type="button"
                  disabled={isPinning}
                  onClick={() => void handlePinParticipant(null)}
                  className="w-full h-8 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <PinOff className="h-3.5 w-3.5" />
                  <span>Clear Spotlight Pin</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Room Permissions
              </p>
              <div className="space-y-1.5">
                {SETTING_ROWS.map((row) => {
                  const Icon = row.icon;
                  const checked = Boolean(controls[row.key]);
                  return (
                    <button
                      key={row.key}
                      type="button"
                      disabled={isUpdatingSettings}
                      onClick={() => void handleToggleSetting(row.key)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-50"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Icon className="h-3.5 w-3.5 text-indigo-400 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-100">
                            {row.label}
                          </p>
                          <p className="text-[10px] text-zinc-400 leading-tight">
                            {row.description}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                          checked
                            ? "bg-indigo-600 justify-end"
                            : "bg-zinc-700 justify-start"
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {raisedHandsQueue.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Hand className="h-3.5 w-3.5" />
              <span>Raised Hands Queue ({raisedHandsQueue.length})</span>
            </p>
            <ol className="space-y-1.5">
              {raisedHandsQueue.map((p, idx) => (
                <li
                  key={`hand-${p.userId}`}
                  className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {p.user.name}
                      </p>
                      {p.handRaisedAt && (
                        <p className="text-[10px] text-amber-200/75 tabular-nums">
                          {formatVnDateTime(p.handRaisedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                  {isHost && (
                    <button
                      type="button"
                      disabled={isTogglingHand}
                      onClick={() => void handleLowerParticipantHand(p)}
                      className="h-7 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-[10px] font-bold cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      Lower
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            In Meeting ({sortedParticipants.length})
          </p>
          <ul className="space-y-2">
            {sortedParticipants.map((p) => (
              <MeetingControlParticipantRow
                key={p.userId}
                participant={p}
                isSelf={Boolean(currentUserId && p.userId === currentUserId)}
                isHost={isHost}
                isPinned={controls.pinnedUserId === p.userId}
                isMuting={isMuting}
                isPinning={isPinning}
                isTogglingHand={isTogglingHand}
                onPin={(id) => void handlePinParticipant(id)}
                onMuteOne={(target, a, v) => void handleMuteOne(target, a, v)}
                onLowerHand={(target) => void handleLowerParticipantHand(target)}
                onKick={openKickModal}
              />
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
