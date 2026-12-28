"use client";

import { AlertCircle, CheckCheck, Loader2, RefreshCw } from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import ChatAttachmentsView from "@/components/chat/chat-attachments-view";
import ChatCallBubble from "@/components/chat/chat-call-bubble";
import ChatMessageActionsMenu from "@/components/chat/chat-message-actions-menu";
import { DELETED_MESSAGE_PLACEHOLDER } from "@/hooks/queries/social-query-keys";
import { formatVnDateTime } from "@/lib/date";
import type { CallType } from "@/types/call";
import type { ChatLightboxItem } from "@/types/chat-media";
import type { ChatMessageItem } from "@/types/social";

interface ChatMessageBubbleProps {
  message: ChatMessageItem;
  isOwn: boolean;
  isGroup: boolean;
  showSenderName: boolean;
  isSeenIndicator: boolean;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onReply: (message: ChatMessageItem) => void;
  onRecall: (messageId: string) => void;
  onDeleteForMe: (messageId: string) => void;
  onRetry: (message: ChatMessageItem) => void;
  onOpenLightbox: (item: ChatLightboxItem) => void;
  onCallBack?: (callType: CallType) => void;
}

export default function ChatMessageBubble({
  message,
  isOwn,
  isGroup,
  showSenderName,
  isSeenIndicator,
  isMenuOpen,
  onToggleMenu,
  onCloseMenu,
  onReply,
  onRecall,
  onDeleteForMe,
  onRetry,
  onOpenLightbox,
  onCallBack,
}: ChatMessageBubbleProps) {
  if (message.messageType === "SYSTEM") {
    return (
      <div className="flex justify-center my-2 px-4">
        <span className="px-3 py-1 rounded-full bg-zinc-200/60 dark:bg-zinc-800/70 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 text-center max-w-md leading-relaxed">
          {message.content}
        </span>
      </div>
    );
  }

  if (message.messageType === "CALL" && !message.isDeleted) {
    return (
      <ChatCallBubble
        message={message}
        isOwn={isOwn}
        onCallBack={onCallBack}
      />
    );
  }

  const timeLabel = formatVnDateTime(message.createdAt);
  const attachments =
    message.attachments && message.attachments.length > 0
      ? message.attachments
      : message.fileUrl
        ? [
            {
              url: message.fileUrl,
              filename: message.fileName || "Attachment",
              mimetype: message.fileType,
              size: message.fileSize,
            },
          ]
        : [];
  const trimmedContent = message.content.trim();

  return (
    <div
      className={`group flex flex-col ${isOwn ? "items-end" : "items-start"}`}
    >
      <div
        className={`flex items-end gap-2 max-w-[85%] sm:max-w-[72%] ${
          isOwn ? "flex-row-reverse" : "flex-row"
        }`}
      >
        {!isOwn && (
          <div className="mb-1 shrink-0">
            <UserAvatar
              userId={message.senderId}
              name={message.sender?.name || "User"}
              avatar={message.sender?.avatar}
              showPresence={false}
              size="sm"
            />
          </div>
        )}

        <div className={`flex flex-col min-w-0 max-w-full ${isOwn ? "items-end" : "items-start"}`}>
          {!isOwn && isGroup && showSenderName && message.sender?.name && (
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1 ml-1">
              {message.sender.name}
            </span>
          )}

          <div
            className={`flex items-center gap-1.5 max-w-full ${
              isOwn ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`min-w-0 max-w-full rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs transition-opacity ${
                message.isDeleted
                  ? "border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-100/80 dark:bg-zinc-900/60 text-zinc-400 italic"
                  : isOwn
                    ? `bg-indigo-600 text-white rounded-br-md ${
                        message.pending ? "opacity-70" : ""
                      } ${message.failed ? "ring-2 ring-red-500/70" : ""}`
                    : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-md"
              }`}
            >
              {message.isDeleted ? (
                <span>{DELETED_MESSAGE_PLACEHOLDER}</span>
              ) : (
                <div className="flex flex-col gap-2">
                  {message.replyTo && (
                    <div
                      className={`rounded-xl px-2.5 py-1.5 border-l-2 text-[11px] ${
                        isOwn
                          ? "bg-white/15 border-white/60 text-indigo-50"
                          : "bg-zinc-100 dark:bg-zinc-800/80 border-indigo-500 text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {message.replyTo.senderName && (
                        <p className="font-bold text-[10px] opacity-90">
                          {message.replyTo.senderName}
                        </p>
                      )}
                      <p className="truncate max-w-full opacity-90">
                        {message.replyTo.content || "Replied message"}
                      </p>
                    </div>
                  )}

                  <ChatAttachmentsView
                    attachments={attachments}
                    messageType={message.messageType}
                    isOwn={isOwn}
                    onOpenLightbox={onOpenLightbox}
                  />

                  {trimmedContent.length > 0 && (
                    <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                      {message.content}
                    </p>
                  )}
                </div>
              )}
            </div>

            {!message.pending && !message.failed && (
              <ChatMessageActionsMenu
                isOwn={isOwn}
                isDeleted={message.isDeleted}
                isOpen={isMenuOpen}
                onToggle={onToggleMenu}
                onClose={onCloseMenu}
                onReply={() => onReply(message)}
                onRecall={() => onRecall(message.id)}
                onDeleteForMe={() => onDeleteForMe(message.id)}
              />
            )}
          </div>

          <div className="flex items-center gap-1.5 mt-1 px-1 text-[10px] text-zinc-400">
            {message.pending ? (
              <span className="inline-flex items-center gap-1 text-zinc-400 italic">
                <Loader2 className="h-2.5 w-2.5 animate-spin" />
                Sending...
              </span>
            ) : message.failed ? (
              <div className="inline-flex items-center gap-2 text-red-500 font-semibold">
                <span className="inline-flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Failed to send
                </span>
                <button
                  type="button"
                  onClick={() => onRetry(message)}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-red-500/12 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-2.5 w-2.5" />
                  Retry
                </button>
              </div>
            ) : (
              <>
                {timeLabel && <span>{timeLabel}</span>}
                {isOwn && isSeenIndicator && (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-indigo-500 dark:text-indigo-400">
                    <CheckCheck className="h-3 w-3" />
                    Seen
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
