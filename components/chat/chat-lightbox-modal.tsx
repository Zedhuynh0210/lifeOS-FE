"use client";

import { useEffect } from "react";
import { Download, X } from "lucide-react";
import type { ChatLightboxItem } from "@/types/chat-media";

interface ChatLightboxModalProps {
  item: ChatLightboxItem | null;
  onClose: () => void;
}

export default function ChatLightboxModal({
  item,
  onClose,
}: ChatLightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Media preview"
      onClick={onClose}
    >
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          title="Open / Download"
          aria-label="Open or download media"
          className="h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
        >
          <Download className="h-4.5 w-4.5" />
        </a>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {item.kind === "VIDEO" ? (
        <video
          src={item.url}
          controls
          autoPlay
          onClick={(e) => e.stopPropagation()}
          className="max-h-[88vh] max-w-[92vw] rounded-2xl bg-black shadow-2xl"
        />
      ) : (
        <img
          src={item.url}
          alt={item.filename || "Media attachment"}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
        />
      )}
    </div>
  );
}
