"use client";

import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/axios";
import { MAX_WEEKLY_HABIT_TARGET } from "@/lib/validation";
import type {
  HabitFormPayload,
  HabitFrequency,
  HabitItem,
} from "@/types/habit";

export interface UseHabitEditorModalParams {
  habit: HabitItem | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSave: (
    payload: HabitFormPayload,
    existingId?: string
  ) => Promise<void> | void;
}

export function useHabitEditorModal({
  habit,
  isSubmitting = false,
  onClose,
  onSave,
}: UseHabitEditorModalParams) {
  const [name, setName] = useState(() => habit?.name ?? "");
  const [description, setDescription] = useState(
    () => habit?.description ?? ""
  );
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreviewUrl, setIconPreviewUrl] = useState<string | null>(null);
  const [color, setColor] = useState(() => habit?.color || "#6366f1");
  const [frequency, setFrequency] = useState<HabitFrequency>(
    () => habit?.frequency ?? "DAILY"
  );
  const [targetCount, setTargetCount] = useState(
    () => habit?.targetCount ?? 1
  );
  const [isActive, setIsActive] = useState(() => habit?.isActive ?? true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSubmitting, onClose]);

  useEffect(() => {
    return () => {
      if (iconPreviewUrl) URL.revokeObjectURL(iconPreviewUrl);
    };
  }, [iconPreviewUrl]);

  const maxTargetCount =
    frequency === "WEEKLY" ? MAX_WEEKLY_HABIT_TARGET : Number.POSITIVE_INFINITY;

  const handleTargetCountChange = (next: number) => {
    setTargetCount(Math.min(maxTargetCount, Math.max(1, next)));
  };

  const handleFrequencyChange = (next: HabitFrequency) => {
    if (next === frequency) return;
    setFrequency(next);
    if (next === "WEEKLY") {
      setTargetCount((count) => Math.min(MAX_WEEKLY_HABIT_TARGET, count));
    }
  };

  const handleSelectIconFile = (file: File | null) => {
    if (iconPreviewUrl) URL.revokeObjectURL(iconPreviewUrl);
    setIconFile(file);
    setIconPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!name.trim()) {
      setError("Please enter a habit name.");
      return;
    }
    if (!habit && !iconFile) {
      setError("Please upload a habit icon image (JPEG, JPG, PNG, or WEBP).");
      return;
    }

    setError("");
    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim(),
          iconFile,
          color,
          frequency,
          targetCount,
          isActive,
        },
        habit?.id
      );
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save habit."));
    }
  };

  return {
    name,
    setName,
    description,
    setDescription,
    iconFile,
    iconPreviewUrl,
    color,
    setColor,
    frequency,
    setFrequency: handleFrequencyChange,
    targetCount,
    maxTargetCount,
    setTargetCount: handleTargetCountChange,
    isActive,
    setIsActive,
    error,
    setError,
    handleSelectIconFile,
    handleSubmit,
  };
}
