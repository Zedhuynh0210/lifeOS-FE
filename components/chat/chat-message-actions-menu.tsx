"use client";

import { useEffect, useRef } from "react";
import { Loader2, MoreHorizontal, Reply, RotateCcw, Trash2 } from "lucide-react";

interface ChatMessageActionsMenuProps {
  isOwn: boolean;
  isDeleted: boolean;
  isOpen: boolean;
  isBusy: boolean;
  onToggle: () => void;
  onClose: () => void;
  onReply: () => void;
  onRecall: () => void;
  onDeleteForMe: () => void;
}

export default function ChatMessageActionsMenu({
  isOwn,
  isDeleted,
  isOpen,
  isBusy,
  onToggle,
  onClose,
  onReply,
  onRecall,
  onDeleteForMe,
}: ChatMessageActionsMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      ref={menuRef}
      className={`relative shrink-0 transition-opacity ${
        isOpen || isBusy
          ? "opacity-100"
          : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
      }`}
    >
      <button
        type="button"
        disabled={isBusy}
        onClick={onToggle}
        title="Message actions"
        aria-label="Message actions"
        aria-expanded={isOpen}
        className="h-7 w-7 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
      >
        {isBusy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <MoreHorizontal className="h-4 w-4" />
        )}
      </button>

      {isOpen && (
        <div
          className={`absolute bottom-full mb-1.5 w-48 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl py-1.5 z-30 ${
            isOwn ? "right-0" : "left-0"
          }`}
        >
          {!isDeleted && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReply();
              }}
              className="w-full px-3 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
            >
              <Reply className="h-3.5 w-3.5 text-indigo-500" />
              <span>Reply</span>
            </button>
          )}

          {isOwn && !isDeleted && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRecall();
              }}
              className="w-full px-3 py-2 text-left text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Recall for everyone</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onDeleteForMe();
            }}
            className="w-full px-3 py-2 text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete for me</span>
          </button>
        </div>
      )}
    </div>
  );
}
