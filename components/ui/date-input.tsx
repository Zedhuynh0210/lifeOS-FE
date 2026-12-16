"use client";

import { useRef } from "react";
import { Calendar } from "lucide-react";

interface DateInputProps {
  id?: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  inputClassName?: string;
}

export default function DateInput({
  id,
  value,
  min,
  max,
  onChange,
  ariaLabel,
  className = "",
  inputClassName = "",
}: DateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    if (typeof el.showPicker === "function") {
      try {
        el.showPicker();
      } catch {
        // Fallback: keep input focused
      }
    }
  };

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <input
        ref={inputRef}
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
        className={`date-input-clean w-full h-8 pl-2.5 pr-8 rounded-lg bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors ${inputClassName}`}
      />
      <button
        type="button"
        onClick={openPicker}
        tabIndex={-1}
        aria-label="Open calendar picker"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
      >
        <Calendar className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
