"use client";

import { useRef, useState } from "react";
import { Calendar, X } from "lucide-react";
import { formatVnDateKeyToDisplay, parseVnDateDisplay } from "@/lib/date";

interface VnDateInputProps {
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  min?: string; // YYYY-MM-DD
  disabled?: boolean;
  placeholder?: string;
}

function autoFormatDateInput(raw: string, prev: string): string {
  const cleaned = raw.replace(/[^\d/]/g, "");
  // When typing digits without slashes, auto-insert dd/MM/yyyy separators
  if (cleaned.length > prev.length && !cleaned.includes("/")) {
    const digits = cleaned.slice(0, 8);
    if (digits.length > 4) {
      return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    }
    if (digits.length > 2) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  }
  if (
    cleaned.length > prev.length &&
    (cleaned.length === 2 || cleaned.length === 5) &&
    !cleaned.endsWith("/")
  ) {
    return `${cleaned}/`;
  }
  return cleaned.slice(0, 10);
}

export default function VnDateInput({
  value,
  onChange,
  min,
  disabled = false,
  placeholder = "dd/mm/yyyy",
}: VnDateInputProps) {
  const nativeRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const displayValue = draft ?? formatVnDateKeyToDisplay(value);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = autoFormatDateInput(e.target.value, displayValue);
    setDraft(formatted);

    if (!formatted.trim()) {
      onChange("");
      setDraft(null);
      return;
    }

    const parsed = parseVnDateDisplay(formatted);
    if (parsed) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    if (draft === null) return;
    const trimmed = draft.trim();
    if (!trimmed) {
      onChange("");
      setDraft(null);
      return;
    }
    const parsed = parseVnDateDisplay(trimmed);
    if (parsed) {
      onChange(parsed);
    }
    setDraft(null);
  };

  const handleOpenPicker = () => {
    const el = nativeRef.current;
    if (!el || disabled) return;
    if (typeof el.showPicker === "function") {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback below
      }
    }
    el.focus();
    el.click();
  };

  return (
    <div className="relative flex items-center">
      <input
        type="text"
        inputMode="numeric"
        value={displayValue}
        disabled={disabled}
        onChange={handleTextChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        aria-label="Deadline (dd/mm/yyyy)"
        className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 pl-3 pr-14 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:opacity-60"
      />

      {/* Hidden native date picker anchored right inside the control */}
      <input
        ref={nativeRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={value}
        min={min}
        disabled={disabled}
        onChange={(e) => {
          setDraft(null);
          onChange(e.target.value);
        }}
        className="sr-only"
      />

      <div className="absolute right-1.5 flex items-center gap-0.5">
        {displayValue && !disabled && (
          <button
            type="button"
            onClick={() => {
              setDraft(null);
              onChange("");
            }}
            aria-label="Clear deadline"
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={handleOpenPicker}
          aria-label="Pick date from calendar"
          className="p-1 rounded-md text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Calendar className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
