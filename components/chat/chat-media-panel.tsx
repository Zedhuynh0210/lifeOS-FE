"use client";

import { useState } from "react";
import {
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  Play,
  Users,
  X,
} from "lucide-react";
import { formatAttachmentSize } from "@/components/chat/chat-attachments-view";
import GroupMembersSection from "@/components/chat/group-members-section";
import { useConversationMediaPanel } from "@/hooks/queries/use-chat-media-query";
import { formatVnDateTime } from "@/lib/date";
import type { ChatLightboxItem, ChatMediaTabType } from "@/types/chat-media";
import type { ChatConversationItem } from "@/types/social";

type InfoPanelTab = "MEMBERS" | ChatMediaTabType;

interface ChatMediaPanelProps {
  conversation: ChatConversationItem;
  currentUserId?: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenLightbox: (item: ChatLightboxItem) => void;
  isCurrentUserAdmin: boolean;
  removingMemberId: string | null;
  isLeaving: boolean;
  isDisbanding: boolean;
  onOpenAddMembers: () => void;
  onOpenDisbandModal: () => void;
  onRemoveMember: (memberUserId: string, memberName: string) => void;
  onLeaveGroup: () => void;
}

export default function ChatMediaPanel({
  conversation,
  currentUserId,
  isOpen,
  onClose,
  onOpenLightbox,
  isCurrentUserAdmin,
  removingMemberId,
  isLeaving,
  isDisbanding,
  onOpenAddMembers,
  onOpenDisbandModal,
  onRemoveMember,
  onLeaveGroup,
}: ChatMediaPanelProps) {
  const isGroup = conversation.type === "GROUP";
  const [prevConvId, setPrevConvId] = useState(conversation.id);
  const [panelTab, setPanelTab] = useState<InfoPanelTab>(
    isGroup ? "MEMBERS" : "MEDIA"
  );

  if (conversation.id !== prevConvId) {
    setPrevConvId(conversation.id);
    setPanelTab(isGroup ? "MEMBERS" : "MEDIA");
  }

  const effectiveTab: InfoPanelTab =
    !isGroup && panelTab === "MEMBERS" ? "MEDIA" : panelTab;

  const {
    activeTab: mediaTab,
    setActiveTab: setMediaTab,
    counts,
    items,
    hasMore,
    isLoading,
    isLoadingMore,
    loadMore,
  } = useConversationMediaPanel(
    conversation.id,
    isOpen && effectiveTab !== "MEMBERS"
  );

  if (!isOpen) return null;

  const selectTab = (tab: InfoPanelTab) => {
    setPanelTab(tab);
    if (tab !== "MEMBERS") setMediaTab(tab);
  };

  const tabs: Array<{ id: InfoPanelTab; label: string; count: number; icon: typeof ImageIcon }> = [
    ...(isGroup
      ? [{ id: "MEMBERS" as const, label: "Members", count: conversation.participants.length, icon: Users }]
      : []),
    { id: "MEDIA", label: "Media", count: counts.media, icon: ImageIcon },
    { id: "FILES", label: "Files", count: counts.files, icon: FileText },
    { id: "LINKS", label: "Links", count: counts.links, icon: Link2 },
  ];

  return (
    <aside className="w-full sm:w-80 shrink-0 border-l border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/90 flex flex-col min-h-0 absolute inset-0 sm:static z-20">
      <div className="px-4 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-2 shrink-0">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
          {isGroup ? "Group Info" : "Media, Files & Links"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close info panel"
          className="h-7 w-7 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className={`p-2 border-b border-zinc-100 dark:border-zinc-800/80 grid gap-1 shrink-0 ${
          isGroup ? "grid-cols-2" : "grid-cols-3"
        }`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = effectiveTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                active
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
              <span
                className={`px-1 py-0.5 rounded-full text-[9px] font-bold leading-none ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
        {effectiveTab === "MEMBERS" && isGroup ? (
          <GroupMembersSection
            conversation={conversation}
            currentUserId={currentUserId}
            isCurrentUserAdmin={isCurrentUserAdmin}
            removingMemberId={removingMemberId}
            isLeaving={isLeaving}
            isDisbanding={isDisbanding}
            onOpenAddModal={onOpenAddMembers}
            onOpenDisbandModal={onOpenDisbandModal}
            onRemoveMember={onRemoveMember}
            onLeaveGroup={onLeaveGroup}
          />
        ) : isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
            <span className="text-xs">Loading...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-400">
            {mediaTab === "MEDIA"
              ? "No photos or videos shared yet."
              : mediaTab === "FILES"
                ? "No documents shared yet."
                : "No links shared yet."}
          </div>
        ) : mediaTab === "MEDIA" ? (
          <div className="grid grid-cols-3 gap-1.5">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onOpenLightbox({ url: item.url, filename: item.filename, kind: item.mediaKind })
                }
                className="relative aspect-square rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {item.mediaKind === "VIDEO" ? (
                  <>
                    <video src={item.url} preload="metadata" muted className="h-full w-full object-cover" />
                    <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center">
                        <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                      </span>
                    </span>
                  </>
                ) : (
                  <img
                    src={item.url}
                    alt={item.filename}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                )}
              </button>
            ))}
          </div>
        ) : mediaTab === "FILES" ? (
          <ul className="space-y-2">
            {items.map((item) => {
              const dateLabel = formatVnDateTime(item.createdAt);
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/60 p-2.5 flex items-center gap-2.5"
                >
                  <div className="h-9 w-9 rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100 truncate">
                      {item.filename}
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                      {[formatAttachmentSize(item.size), item.sender?.name, dateLabel]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    title="Open / Download"
                    aria-label={`Download ${item.filename}`}
                    className="h-8 w-8 rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800 text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => {
              const dateLabel = formatVnDateTime(item.createdAt);
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/60 p-2.5 flex flex-col gap-1"
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="line-clamp-1">{item.url}</span>
                  </a>
                  {item.content && item.content.trim() !== item.url && (
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300 line-clamp-2 break-words">
                      {item.content}
                    </p>
                  )}
                  <p className="text-[10px] text-zinc-400">
                    {[item.sender?.name, dateLabel].filter(Boolean).join(" · ")}
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        {effectiveTab !== "MEMBERS" && hasMore && !isLoading && (
          <div className="pt-3 flex justify-center">
            <button
              type="button"
              disabled={isLoadingMore}
              onClick={() => void loadMore()}
              className="px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isLoadingMore && <Loader2 className="h-3 w-3 animate-spin" />}
              <span>{isLoadingMore ? "Loading..." : "Load more"}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
