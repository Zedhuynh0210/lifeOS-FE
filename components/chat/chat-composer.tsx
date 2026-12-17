"use client";

import { useRef } from "react";
import {
  FileText,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  Reply,
  Send,
  X,
} from "lucide-react";
import type { ChatMessageItem, ChatTypingUser } from "@/types/social";

interface ChatComposerProps {
  draft: string;
  onDraftChange: (val: string) => void;
  selectedFile: File | null;
  filePreviewUrl: string | null;
  onSelectFile: (file: File | null) => void;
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
  selectedFile,
  filePreviewUrl,
  onSelectFile,
  replyingTo,
  onCancelReply,
  typingUsers,
  isSending,
  onSend,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSend = Boolean(draft.trim() || selectedFile) && !isSending;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/80 px-4 py-3 flex flex-col gap-2">
      {/* Live Typing Indicator */}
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

      {/* Reply Preview Banner */}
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

      {/* Selected File / Image Preview */}
      {selectedFile && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-indigo-500/8 border border-indigo-500/20 px-3 py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {filePreviewUrl ? (
              <img
                src={filePreviewUrl}
                alt={selectedFile.name}
                className="h-10 w-10 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
              />
            ) : (
              <div className="h-9 w-9 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <FileText className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100 truncate">
                {selectedFile.name}
              </p>
              <p className="text-[10px] text-zinc-500">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
            aria-label="Remove attached file"
            className="p-1 rounded-lg text-zinc-400 hover:text-red-500 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Input Row */}
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            if (file) onSelectFile(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isSending}
          title="Attach image or file"
          aria-label="Attach image or file"
          className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
        >
          {selectedFile?.type.startsWith("image/") ? (
            <ImageIcon className="h-4 w-4 text-indigo-500" />
          ) : (
            <Paperclip className="h-4 w-4" />
          )}
        </button>

        <textarea
          rows={1}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
          className="flex-1 min-h-10 max-h-28 px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 custom-scrollbar"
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
