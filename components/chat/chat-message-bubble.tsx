"use client";

import {
  AlertCircle,
  CheckCheck,
  Download,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import UserAvatar from "@/components/friends/user-avatar";
import ChatMessageActionsMenu from "@/components/chat/chat-message-actions-menu";
import { DELETED_MESSAGE_PLACEHOLDER } from "@/hooks/queries/social-query-keys";
import { formatVnDateTime } from "@/lib/date";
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
  onPreviewImage: (url: string) => void;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
  onPreviewImage,
}: ChatMessageBubbleProps) {
  if (message.messageType === "SYSTEM") {
    return (
      <div className="flex justify-center my-2 px-4">
        <span className="px-3 py-1 rounded-full bg-zinc-200/70 dark:bg-zinc-800/80 text-[11px] font-medium text-zinc-600 dark:text-zinc-400 text-center">
          {message.content}
        </span>
      </div>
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

        <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
          {!isOwn && isGroup && showSenderName && message.sender?.name && (
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1 ml-1">
              {message.sender.name}
            </span>
          )}

          <div
            className={`flex items-center gap-1.5 ${
              isOwn ? "flex-row-reverse" : "flex-row"
            }`}
          >
            {/* Message Content Bubble */}
            <div
              className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs transition-opacity ${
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
                  {/* Quoted Reply Snippet */}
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
                      <p className="truncate max-w-[220px] opacity-90">
                        {message.replyTo.content || "Replied message"}
                      </p>
                    </div>
                  )}

                  {/* Attachments (IMAGE & FILE array from message.attachments) */}
                  {attachments.map((att, attIdx) => {
                    const isImageAtt =
                      message.messageType === "IMAGE" ||
                      Boolean(att.mimetype?.startsWith("image/"));

                    if (isImageAtt && att.url) {
                      return (
                        <button
                          key={`${att.url}-${attIdx}`}
                          type="button"
                          onClick={() => onPreviewImage(att.url)}
                          className="block rounded-xl overflow-hidden max-w-[260px] cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                          <img
                            src={att.url}
                            alt={att.filename}
                            className="max-h-64 w-auto object-cover rounded-xl hover:opacity-95 transition-opacity"
                          />
                        </button>
                      );
                    }

                    const fileContent = (
                      <>
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isOwn
                              ? "bg-white/20 text-white"
                              : "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                          }`}
                        >
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold truncate max-w-[180px]">
                            {att.filename}
                          </p>
                          {att.size ? (
                            <p
                              className={`text-[10px] ${
                                isOwn ? "text-indigo-100" : "text-zinc-400"
                              }`}
                            >
                              {formatFileSize(att.size)}
                            </p>
                          ) : null}
                        </div>
                        {att.url && (
                          <Download className="h-3.5 w-3.5 shrink-0 opacity-80" />
                        )}
                      </>
                    );

                    const cardClass = `flex items-center gap-2.5 rounded-xl px-3 py-2 border transition-colors ${
                      isOwn
                        ? "bg-white/15 border-white/25 hover:bg-white/20 text-white"
                        : "bg-zinc-50 dark:bg-zinc-950/70 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100"
                    }`;

                    return att.url ? (
                      <a
                        key={`${att.url}-${attIdx}`}
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        className={cardClass}
                      >
                        {fileContent}
                      </a>
                    ) : (
                      <div key={`${att.filename}-${attIdx}`} className={cardClass}>
                        {fileContent}
                      </div>
                    );
                  })}

                  {/* Text Content / Caption (skip when empty "") */}
                  {trimmedContent.length > 0 && (
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Compact 3-Dot Actions Menu */}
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

          {/* Timestamp / Pending / Failed Retry / Seen Receipt */}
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
