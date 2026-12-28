"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  FileText,
  Film,
  Loader2,
  Paperclip,
  Reply,
  Send,
  X,
} from "lucide-react";
import { formatAttachmentSize } from "@/components/chat/chat-attachments-view";
import { MAX_CHAT_FILES } from "@/hooks/chat/use-chat-window";
import type { ChatMessageItem, ChatTypingUser } from "@/types/social";

interface ChatComposerProps {
  draft: string;
  onDraftChange: (val: string) => void;
  selectedFiles: File[];
  maxFiles?: number;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  replyingTo: ChatMessageItem | null;
  onCancelReply: () => void;
  typingUsers: ChatTypingUser[];
  isSending: boolean;
  onSend: () => void;
}

function formatTypingLine(users: ChatTypingUser[]): string {
  if (users.length === 0) return "";
  if (users.length === 1) return `${users[0].userName} is typing...`;
  if (users.length === 2) {
    return `${users[0].userName} and ${users[1].userName} are typing...`;
  }
  return `${users[0].userName} and ${users.length - 1} others are typing...`;
}

export default function ChatComposer({
  draft,
  onDraftChange,
  selectedFiles,
  maxFiles = MAX_CHAT_FILES,
  onAddFiles,
  onRemoveFile,
  replyingTo,
  onCancelReply,
  typingUsers,
  isSending,
  onSend,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSend =
    Boolean(draft.trim() || selectedFiles.length > 0) && !isSending;

  const previews = useMemo(
    () =>
      selectedFiles.map((file) => ({
        file,
        isImage: file.type.startsWith("image/"),
        isVideo: file.type.startsWith("video/"),
        previewUrl: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : null,
      })),
    [selectedFiles]
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      });
    };
  }, [previews]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/80 px-4 py-3 flex flex-col gap-2">
      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 px-1">
          <span className="inline-flex items-center gap-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.2s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.1s]" />
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" />
          </span>
          <span>{formatTypingLine(typingUsers)}</span>
        </div>
      )}

      {replyingTo && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border-l-2 border-indigo-500 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Reply className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-zinc-700 dark:text-zinc-200">
                Replying to {replyingTo.sender?.name || "message"}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-md">
                {replyingTo.content ||
                  replyingTo.fileName ||
                  `[${replyingTo.messageType}]`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label="Cancel reply"
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Multi-file Preview Strip (up to 5 files) */}
      {previews.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[10px] font-semibold text-zinc-400 px-0.5">
            <span>
              Attachments ({previews.length}/{maxFiles})
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
            {previews.map((item, idx) => (
              <div
                key={`${item.file.name}-${item.file.size}-${idx}`}
                className="relative flex items-center gap-2 rounded-xl bg-indigo-500/8 border border-indigo-500/20 px-2.5 py-1.5 shrink-0 max-w-[200px]"
              >
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-10 w-10 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    {item.isVideo ? (
                      <Film className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                )}
                <div className="min-w-0 pr-4">
                  <p className="text-[11px] font-bold text-zinc-800 dark:text-zinc-100 truncate">
                    {item.file.name}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    {formatAttachmentSize(item.file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveFile(idx)}
                  aria-label={`Remove ${item.file.name}`}
                  className="absolute top-1 right-1 h-5 w-5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 hover:bg-red-500 hover:text-white text-zinc-500 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Row */}
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const list = e.target.files ? Array.from(e.target.files) : [];
            if (list.length > 0) onAddFiles(list);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isSending || (maxFiles >= MAX_CHAT_FILES && selectedFiles.length >= maxFiles)}
          title={`Attach up to ${maxFiles} file${maxFiles === 1 ? "" : "s"}`}
          aria-label="Attach images or files"
          className="relative h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Paperclip className="h-4 w-4" />
          {selectedFiles.length > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">
              {selectedFiles.length}
            </span>
          )}
        </button>

        <textarea
          rows={1}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 min-w-0 min-h-10 max-h-28 px-3 sm:px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 custom-scrollbar"
        />

        <button
          type="button"
          disabled={!canSend}
          onClick={onSend}
          aria-label="Send message"
          className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white disabled:text-zinc-500 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 shadow-xs shadow-indigo-600/20 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
    </div>
  );
}
