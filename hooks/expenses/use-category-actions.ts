"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "@/hooks/queries/use-categories-query";
import type { CategoryItem, CreateCategoryPayload } from "@/types/category";

interface UseCategoryActionsParams {
  onDeletedCategory?: (deletedId: string) => void;
}

export function useCategoryActions({
  onDeletedCategory,
}: UseCategoryActionsParams = {}) {
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(
    null
  );
  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(
    null
  );
  const [deleteCategoryError, setDeleteCategoryError] = useState<string | null>(
    null
  );

  const createCategoryMutation = useCreateCategoryMutation();
  const updateCategoryMutation = useUpdateCategoryMutation();
  const deleteCategoryMutation = useDeleteCategoryMutation();

  const isSavingCategory =
    createCategoryMutation.isPending || updateCategoryMutation.isPending;

  const handleSaveCategory = async (
    payload: CreateCategoryPayload,
    existingId?: string
  ) => {
    if (existingId) {
      try {
        await updateCategoryMutation.mutateAsync({ id: existingId, payload });
        toast.success(`Updated category "${payload.name}"`);
        setIsCategoryModalOpen(false);
        setEditingCategory(null);
      } catch (err: unknown) {
        const msg = getApiErrorMessage(err, "Failed to update category");
        toast.error(msg);
        throw new Error(msg);
      }
      return;
    }

    try {
      await createCategoryMutation.mutateAsync(payload);
      toast.success(`Created category "${payload.name}"`);
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, "Failed to create category");
      toast.error(msg);
      throw new Error(msg);
    }
  };

  const confirmDeleteCategory = async () => {
    if (!deletingCategory || deleteCategoryMutation.isPending) return;
    const target = deletingCategory;
    setDeleteCategoryError(null);
    try {
      await deleteCategoryMutation.mutateAsync(target.id);
      onDeletedCategory?.(target.id);
      setDeletingCategory(null);
      toast.success(`Deleted category "${target.name}"`);
    } catch (err: unknown) {
      const msg = getApiErrorMessage(
        err,
        "Cannot delete category while active transactions exist."
      );
      setDeleteCategoryError(msg);
      toast.error(msg);
    }
  };

  return {
    isCategoryModalOpen,
    editingCategory,
    isSavingCategory,
    openCreateCategoryModal: () => {
      setEditingCategory(null);
      setIsCategoryModalOpen(true);
    },
    openEditCategoryModal: (category: CategoryItem) => {
      setEditingCategory(category);
      setIsCategoryModalOpen(true);
    },
    closeCategoryModal: () => {
      if (!isSavingCategory) {
        setIsCategoryModalOpen(false);
        setEditingCategory(null);
      }
    },
    handleSaveCategory,
    deletingCategory,
    deleteCategoryError,
    isDeletingCategory: deleteCategoryMutation.isPending,
    requestDeleteCategory: (category: CategoryItem) => {
      setDeleteCategoryError(null);
      setDeletingCategory(category);
    },
    cancelDeleteCategory: () => {
      if (!deleteCategoryMutation.isPending) {
        setDeletingCategory(null);
        setDeleteCategoryError(null);
      }
    },
    confirmDeleteCategory,
  };
}
