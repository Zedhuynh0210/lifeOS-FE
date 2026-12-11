"use client";

import { useRef } from "react";
import { Check, ImagePlus, RotateCcw, Upload } from "lucide-react";
import HabitIcon from "@/components/habits/habit-icon";
import {
  ALLOWED_HABIT_ICON_TYPES,
  MAX_HABIT_ICON_BYTES,
} from "@/services/habit";
import { HABIT_COLOR_PALETTE, type HabitFrequency } from "@/types/habit";

interface HabitAppearanceFieldsProps {
  isEditMode: boolean;
  name: string;
  frequency: HabitFrequency;
  targetCount: number;
  existingIcon?: string;
  iconFile: File | null;
  iconPreviewUrl: string | null;
  color: string;
  disabled?: boolean;
  onSelectIconFile: (file: File | null) => void;
  onColorChange: (color: string) => void;
  onValidationError: (msg: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function HabitAppearanceFields({
  isEditMode,
  name,
  frequency,
  targetCount,
  existingIcon,
  iconFile,
  iconPreviewUrl,
  color,
  disabled = false,
  onSelectIconFile,
  onColorChange,
  onValidationError,
}: HabitAppearanceFieldsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeIconSrc = iconPreviewUrl || existingIcon || "flame";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const mime = file.type.toLowerCase();
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const validExt = ["jpeg", "jpg", "png", "webp"].includes(ext);
    const validMime = (ALLOWED_HABIT_ICON_TYPES as readonly string[]).includes(
      mime
    );

    if (!validMime && !validExt) {
      onValidationError("Icon must be a JPEG, JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_HABIT_ICON_BYTES) {
      onValidationError("Icon image must be 5MB or smaller.");
      return;
    }

    onValidationError("");
    onSelectIconFile(file);
  };

  return (
    <>
      {/* Live Preview */}
      <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
            style={{
              backgroundColor: `${color}18`,
              borderColor: `${color}35`,
              color,
            }}
          >
            <HabitIcon icon={activeIconSrc} className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
              {name.trim() || "Habit preview"}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {frequency === "WEEKLY"
                ? `${targetCount} ${targetCount === 1 ? "session" : "sessions"} / week`
                : `${targetCount} ${targetCount === 1 ? "time" : "times"} / day`}
            </p>
          </div>
        </div>
        <span
          className="h-7 w-7 rounded-full flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: color }}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.8]" />
        </span>
      </div>

      {/* Icon Image Upload */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Icon Image {!isEditMode && <span className="text-red-500">*</span>}
          </label>
          <span className="text-[10px] font-medium text-zinc-400">
            {isEditMode
              ? "Optional — keep current or upload new"
              : "JPEG, JPG, PNG, WEBP (max 5MB)"}
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          disabled={disabled}
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-950/50 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0">
              {iconPreviewUrl || existingIcon ? (
                <HabitIcon icon={activeIconSrc} className="h-4.5 w-4.5" />
              ) : (
                <ImagePlus className="h-4 w-4 text-zinc-400" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                {iconFile
                  ? iconFile.name
                  : isEditMode && existingIcon
                    ? "Current habit icon"
                    : "No image selected"}
              </p>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                {iconFile
                  ? formatFileSize(iconFile.size)
                  : "Upload a clean square icon image"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {iconFile && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelectIconFile(null)}
                title={isEditMode ? "Revert to existing icon" : "Remove file"}
                className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3" />
                {isEditMode ? "Revert" : "Clear"}
              </button>
            )}
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Upload className="h-3 w-3" />
              {iconFile || (isEditMode && existingIcon) ? "Change" : "Choose File"}
            </button>
          </div>
        </div>
      </div>

      {/* Color Palette */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Accent Color
        </label>
        <div className="flex flex-wrap gap-2">
          {HABIT_COLOR_PALETTE.map((swatch) => {
            const selected = color.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                disabled={disabled}
                title={swatch.name}
                onClick={() => onColorChange(swatch.hex)}
                className={`h-8 w-8 rounded-full flex items-center justify-center transition-transform cursor-pointer disabled:opacity-60 ${
                  selected
                    ? "scale-110 ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-zinc-900"
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: swatch.hex }}
              >
                {selected && (
                  <Check className="h-3.5 w-3.5 text-white stroke-[3]" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
