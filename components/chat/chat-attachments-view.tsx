"use client";

import { Download, FileText } from "lucide-react";
import type { ChatLightboxItem } from "@/types/chat-media";
import type { ChatAttachmentItem, ChatMessageType } from "@/types/social";

interface ChatAttachmentsViewProps {
  attachments: ChatAttachmentItem[];
  messageType: ChatMessageType;
  isOwn: boolean;
  onOpenLightbox: (item: ChatLightboxItem) => void;
}

export function formatAttachmentSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatAttachmentsView({
  attachments,
  messageType,
  isOwn,
  onOpenLightbox,
}: ChatAttachmentsViewProps) {
  if (attachments.length === 0) return null;

  const images: ChatAttachmentItem[] = [];
  const videos: ChatAttachmentItem[] = [];
  const files: ChatAttachmentItem[] = [];

  for (const att of attachments) {
    const mime = (att.mimetype || "").toLowerCase();
    if (mime.startsWith("video/")) {
      videos.push(att);
    } else if (mime.startsWith("image/") || (!mime && messageType === "IMAGE")) {
      images.push(att);
    } else {
      files.push(att);
    }
  }

  const imageGridClass =
    images.length === 1
      ? "block max-w-full"
      : images.length === 2
        ? "grid grid-cols-2 gap-1.5 w-full max-w-[300px]"
        : "grid grid-cols-3 gap-1.5 w-full max-w-[320px]";

  return (
    <div className="flex flex-col gap-2">
      {/* Image Grid (1 = single, 2 = 2 cols, 3+ = 3 cols) */}
      {images.length > 0 && (
        <div className={imageGridClass}>
          {images.map((att, idx) =>
            att.url ? (
              <button
                key={`${att.url}-${idx}`}
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    url: att.url,
                    filename: att.filename,
                    kind: "IMAGE",
                  })
                }
                className={`block rounded-xl overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                  images.length === 1
                    ? "max-w-full sm:max-w-[260px]"
                    : "aspect-square w-full"
                }`}
              >
                <img
                  src={att.url}
                  alt={att.filename}
                  className={
                    images.length === 1
                      ? "max-h-64 max-w-full w-auto object-cover rounded-xl hover:opacity-95 transition-opacity"
                      : "h-full w-full object-cover hover:opacity-95 transition-opacity"
                  }
                />
              </button>
            ) : null
          )}
        </div>
      )}

      {/* Video Players */}
      {videos.map((att, idx) =>
        att.url ? (
          <video
            key={`${att.url}-${idx}`}
            controls
            preload="metadata"
            src={att.url}
            className="max-h-64 w-full max-w-[280px] rounded-xl bg-black"
          />
        ) : null
      )}

      {/* Document / Archive Files */}
      {files.map((att, idx) => {
        const cardClass = `flex items-center gap-2.5 rounded-xl px-3 py-2 border transition-colors ${
          isOwn
            ? "bg-white/15 border-white/25 hover:bg-white/20 text-white"
            : "bg-zinc-50 dark:bg-zinc-950/70 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100"
        }`;

        const inner = (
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
              <p className="text-xs font-bold truncate">
                {att.filename}
              </p>
              {att.size ? (
                <p
                  className={`text-[10px] ${
                    isOwn ? "text-indigo-100" : "text-zinc-400"
                  }`}
                >
                  {formatAttachmentSize(att.size)}
                </p>
              ) : null}
            </div>
            {att.url && <Download className="h-3.5 w-3.5 shrink-0 opacity-80" />}
          </>
        );

        return att.url ? (
          <a
            key={`${att.url}-${idx}`}
            href={att.url}
            target="_blank"
            rel="noreferrer"
            className={cardClass}
          >
            {inner}
          </a>
        ) : (
          <div key={`${att.filename}-${idx}`} className={cardClass}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}
