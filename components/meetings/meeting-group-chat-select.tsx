"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MessageSquare, Users } from "lucide-react";
import type { ChatConversationItem } from "@/types/social";

interface MeetingGroupChatSelectProps {
  value: string;
  conversations: ChatConversationItem[];
  onChange: (conversationId: string) => void;
}

export default function MeetingGroupChatSelect({
  value,
  conversations,
  onChange,
}: MeetingGroupChatSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const selected = conversations.find((c) => c.id === value) ?? null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
          open
            ? "border-indigo-500 ring-2 ring-indigo-500/25"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <MessageSquare
            className={`h-3.5 w-3.5 shrink-0 ${
              selected ? "text-indigo-500" : "text-zinc-400"
            }`}
          />
          {selected ? (
            <>
              <span className="truncate text-zinc-900 dark:text-zinc-100">
                {selected.name || "Group Chat"}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold shrink-0">
                {selected.participants.length}
              </span>
            </>
          ) : (
            <span className="truncate text-zinc-500 dark:text-zinc-400 font-medium">
              None (pick friends below)
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-indigo-500" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-30 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 p-1.5 max-h-56 overflow-y-auto"
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
              !value
                ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Users className="h-3.5 w-3.5 opacity-70 shrink-0" />
              <span className="truncate">None (pick friends below)</span>
            </span>
            {!value && (
              <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            )}
          </button>

          {conversations.length > 0 && (
            <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />
          )}

          {conversations.map((conv) => {
            const isSelected = conv.id === value;
            return (
              <button
                key={conv.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(conv.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                    : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="h-6 w-6 rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <MessageSquare className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{conv.name || "Group Chat"}</span>
                  <span className="text-[10px] font-medium text-zinc-400 shrink-0">
                    ({conv.participants.length} members)
                  </span>
                </span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
