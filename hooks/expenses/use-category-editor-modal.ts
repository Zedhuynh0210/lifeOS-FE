"use client";

import { useEffect, useState } from "react";
import type {
  CategoryItem,
  CategoryType,
  CreateCategoryPayload,
} from "@/types/category";

interface UseCategoryEditorModalParams {
  open: boolean;
  category?: CategoryItem | null;
  defaultType?: CategoryType;
  existingCategories: CategoryItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: CreateCategoryPayload,
    existingId?: string
  ) => Promise<void>;
}

export function useCategoryEditorModal({
  open,
  category = null,
  defaultType = "EXPENSE",
  existingCategories,
  isSubmitting,
  onClose,
  onSubmit,
}: UseCategoryEditorModalParams) {
  const isEditing = Boolean(category);
  const syncKey = open ? (category?.id ?? `new-${defaultType}`) : "closed";

  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  const [name, setName] = useState(category?.name ?? "");
  const [type, setType] = useState<CategoryType>(category?.type ?? defaultType);
  const [icon, setIcon] = useState<string>(
    category?.icon || (defaultType === "INCOME" ? "briefcase" : "utensils")
  );
  const [color, setColor] = useState<string>(
    category?.color || (defaultType === "INCOME" ? "#10B981" : "#6366F1")
  );
  const [error, setError] = useState<string | null>(null);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (open) {
      const nextType = category?.type ?? defaultType;
      setName(category?.name ?? "");
      setType(nextType);
      setIcon(
        category?.icon || (nextType === "INCOME" ? "briefcase" : "utensils")
      );
      setColor(
        category?.color || (nextType === "INCOME" ? "#10B981" : "#6366F1")
      );
      setError(null);
    }
  }

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isSubmitting, onClose]);

  const handleTypeChange = (nextType: CategoryType) => {
    setType(nextType);
    setError(null);
    if (!isEditing) {
      if (nextType === "INCOME" && icon === "utensils") {
        setIcon("briefcase");
        setColor("#10B981");
      } else if (nextType === "EXPENSE" && icon === "briefcase") {
        setIcon("utensils");
        setColor("#6366F1");
      }
    }
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (error) setError(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Category name is required.");
      return;
    }

    const isDuplicate = existingCategories.some(
      (cat) =>
        cat.id !== category?.id &&
        cat.type === type &&
        cat.name.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setError(
        `A ${type.toLowerCase()} category named "${trimmed}" already exists.`
      );
      return;
    }

    setError(null);
    try {
      await onSubmit({ name: trimmed, type, icon, color }, category?.id);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : isEditing
            ? "Failed to update category."
            : "Failed to create category."
      );
    }
  };

  return {
    isEditing,
    name,
    type,
    icon,
    color,
    error,
    setIcon,
    setColor,
    handleTypeChange,
    handleNameChange,
    handleFormSubmit,
  };
}
