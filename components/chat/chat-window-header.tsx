"use client";

import {
  ArrowLeft,
  Loader2,
  PanelRight,
  Phone,
  PhoneCall,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import type { CallSessionItem } from "@/types/call";
import type { ChatConversationItem, SocialUserSummary } from "@/types/social";

interface ChatWindowHeaderProps {
  conversation: ChatConversationItem;
  peer: SocialUserSummary | null;
  displayName: string;
  isGroup: boolean;
  peerOnline: boolean;
  peerStatusLabel: string;
  isMediaPanelOpen: boolean;
  onToggleMediaPanel: () => void;
  onOpenAddMembers?: () => void;
  onBackMobile?: () => void;
  activeConversationCall: CallSessionItem | null;
  isAlreadyInThisCall: boolean;
  isCallBusy: boolean;
  onStartAudioCall: () => void;
  onStartVideoCall: () => void;
  onJoinActiveCall: (call: CallSessionItem) => void;
}

export default function ChatWindowHeader({
  conversation,
  peer,
  displayName,
  isGroup,
  peerOnline,
  peerStatusLabel,
  isMediaPanelOpen,
  onToggleMediaPanel,
  onOpenAddMembers,
  onBackMobile,
  activeConversationCall,
  isAlreadyInThisCall,
  isCallBusy,
  onStartAudioCall,
  onStartVideoCall,
  onJoinActiveCall,
}: ChatWindowHeaderProps) {
  const showJoinBanner = Boolean(activeConversationCall && !isAlreadyInThisCall);

  return (
    <div className="shrink-0">
      <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBackMobile && (
            <button
              type="button"
              onClick={onBackMobile}
              aria-label="Back to conversations"
              className="md:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          {isGroup ? (
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0 overflow-hidden">
              {conversation.avatar ? (
                <img
                  src={conversation.avatar}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Users className="h-5 w-5" />
              )}
            </div>
          ) : (
            <UserAvatar
              userId={peer?.id}
              name={displayName}
              avatar={conversation.avatar || peer?.avatar}
              isOnline={Boolean(peer?.isOnline)}
              lastSeenAt={peer?.lastSeenAt}
              showPresence={Boolean(peer?.id)}
              size="sm"
            />
          )}

          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">
              {displayName}
            </h2>
            <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {isGroup ? (
                <button
                  type="button"
                  onClick={onToggleMediaPanel}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  {conversation.participants.length || 1} members
                </button>
              ) : (
                <span
                  className={
                    peerOnline
                      ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                      : ""
                  }
                >
                  {peerStatusLabel}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isGroup && onOpenAddMembers && (
            <button
              type="button"
              onClick={onOpenAddMembers}
              title="Add members"
              aria-label="Add members to group"
              className="h-9 px-2.5 sm:px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <UserPlus className="h-4 w-4 shrink-0" />
              <span className="hidden lg:inline">Add Members</span>
            </button>
          )}

          <button
            type="button"
            disabled={isCallBusy}
            onClick={onStartAudioCall}
            title="Voice call"
            aria-label="Start voice call"
            className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-emerald-500/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <Phone className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={isCallBusy}
            onClick={onStartVideoCall}
            title="Video call"
            aria-label="Start video call"
            className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <Video className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMediaPanel}
            title="Media, Files & Links"
            aria-label="Toggle Media, Files & Links panel"
            aria-pressed={isMediaPanelOpen}
            className={`h-9 w-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isMediaPanelOpen
                ? "border-indigo-500/40 bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showJoinBanner && activeConversationCall && (
        <div className="px-4 sm:px-5 py-2.5 bg-emerald-500/12 border-b border-emerald-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <PhoneCall className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 truncate">
              {activeConversationCall.callType === "VIDEO"
                ? "Video call in progress"
                : "Voice call in progress"}
            </span>
          </div>

          <button
            type="button"
            disabled={isCallBusy}
            onClick={() => onJoinActiveCall(activeConversationCall)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
          >
            {isCallBusy && <Loader2 className="h-3 w-3 animate-spin" />}
            <span>Join</span>
          </button>
        </div>
      )}
    </div>
  );
}
