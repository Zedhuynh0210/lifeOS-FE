"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, User } from "lucide-react";
import { PRIORITY_CONFIG } from "@/components/tasks/kanban-data";
import type { MeetingParticipant } from "@/types/meeting";
import type { TaskPriority } from "@/types/task";

const PRIORITY_OPTIONS: readonly TaskPriority[] = [
  "low",
  "medium",
  "high",
  "urgent",
];

function useClickOutside(
  ref: React.RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void
) {
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [ref, open, onClose]);
}

interface AssigneeSelectProps {
  value: string;
  participants: MeetingParticipant[];
  onChange: (userId: string) => void;
}

export function MeetingAssigneeSelect({
  value,
  participants,
  onChange,
}: AssigneeSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  useClickOutside(containerRef, open, () => setOpen(false));

  const selected = participants.find((p) => p.userId === value) ?? null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
          open
            ? "border-indigo-500 ring-2 ring-indigo-500/25"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selected ? (
            <>
              {selected.user.avatar ? (
                <img
                  src={selected.user.avatar}
                  alt={selected.user.name}
                  className="h-5 w-5 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                />
              ) : (
                <span className="h-5 w-5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                  {selected.user.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="truncate text-zinc-900 dark:text-zinc-100">
                {selected.user.name}
              </span>
              {selected.role === "HOST" && (
                <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 text-[9px] font-bold uppercase shrink-0">
                  Host
                </span>
              )}
            </>
          ) : (
            <>
              <User className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="text-zinc-400 font-medium truncate">
                Select member...
              </span>
            </>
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
          {participants.length === 0 ? (
            <p className="px-2.5 py-3 text-center text-xs text-zinc-400">
              No participants found
            </p>
          ) : (
            participants.map((p) => {
              const isSelected = p.userId === value;
              return (
                <button
                  key={p.userId}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(p.userId);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                      : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {p.user.avatar ? (
                      <img
                        src={p.user.avatar}
                        alt={p.user.name}
                        className="h-6 w-6 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                      />
                    ) : (
                      <span className="h-6 w-6 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                        {p.user.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="truncate">{p.user.name}</span>
                    {p.role === "HOST" && (
                      <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 text-[9px] font-bold uppercase shrink-0">
                        Host
                      </span>
                    )}
                  </span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

interface PrioritySelectProps {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
}

export function MeetingPrioritySelect({
  value,
  onChange,
}: PrioritySelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  useClickOutside(containerRef, open, () => setOpen(false));

  const selectedMeta = PRIORITY_CONFIG[value];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full h-10 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
          open
            ? "border-indigo-500 ring-2 ring-indigo-500/25"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${selectedMeta.dot}`}
          />
          <span className="truncate text-zinc-900 dark:text-zinc-100">
            {selectedMeta.label}
          </span>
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
          className="absolute left-0 right-0 mt-1.5 z-30 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 p-1.5"
        >
          {PRIORITY_OPTIONS.map((level) => {
            const meta = PRIORITY_CONFIG[level];
            const isSelected = level === value;
            return (
              <button
                key={level}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(level);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                    : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                  <span>{meta.label}</span>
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
