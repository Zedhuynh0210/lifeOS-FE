"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useCreateExpenseMutation,
  useExpenseDetailQuery,
  useUpdateExpenseMutation,
} from "@/hooks/queries/use-expenses-query";
import {
  useDeleteExpenseMutation,
  useRestoreExpenseMutation,
} from "@/hooks/queries/use-expense-trash-query";
import type { CreateExpensePayload, ExpenseItem } from "@/types/expense";

export function useExpenseActions(hasToken = true) {
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(
    null
  );
  const [viewingExpenseSeed, setViewingExpenseSeed] =
    useState<ExpenseItem | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<ExpenseItem | null>(
    null
  );

  const createExpenseMutation = useCreateExpenseMutation();
  const updateExpenseMutation = useUpdateExpenseMutation();
  const deleteExpenseMutation = useDeleteExpenseMutation();
  const restoreExpenseMutation = useRestoreExpenseMutation();
  const expenseDetailQuery = useExpenseDetailQuery(
    viewingExpenseSeed?.id,
    hasToken && Boolean(viewingExpenseSeed?.id)
  );

  const isSavingExpense =
    createExpenseMutation.isPending || updateExpenseMutation.isPending;

  const handleSaveExpense = async (
    payload: CreateExpensePayload,
    existingId?: string
  ) => {
    if (existingId) {
      try {
        await updateExpenseMutation.mutateAsync({
          id: existingId,
          payload: {
            ...payload,
            note: payload.note ?? "",
          },
        });
        toast.success("Transaction updated successfully");
        setIsExpenseModalOpen(false);
        setEditingExpense(null);
      } catch (err: unknown) {
        const msg = getApiErrorMessage(err, "Failed to update transaction");
        toast.error(msg);
        throw new Error(msg);
      }
      return;
    }

    try {
      await createExpenseMutation.mutateAsync(payload);
      toast.success(
        payload.type === "INCOME"
          ? "Income transaction added"
          : "Expense transaction added"
      );
      setIsExpenseModalOpen(false);
      setEditingExpense(null);
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, "Failed to create transaction");
      toast.error(msg);
      throw new Error(msg);
    }
  };

  const confirmDeleteExpense = async () => {
    if (!deletingExpense || deleteExpenseMutation.isPending) return;
    const removed = deletingExpense;
    try {
      await deleteExpenseMutation.mutateAsync(removed.id);
      if (viewingExpenseSeed?.id === removed.id) setViewingExpenseSeed(null);
      setDeletingExpense(null);

      toast.success("Transaction moved to Trash", {
        duration: 6000,
        classNames: { actionButton: "toast-restore-btn" },
        action: {
          label: "Restore",
          onClick: () => {
            restoreExpenseMutation
              .mutateAsync(removed.id)
              .then(() => {
                toast.success("Transaction restored");
              })
              .catch((err: unknown) => {
                toast.error(
                  getApiErrorMessage(err, "Failed to restore transaction")
                );
              });
          },
        },
      });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete transaction"));
    }
  };

  const viewingExpense = viewingExpenseSeed
    ? (expenseDetailQuery.data ?? viewingExpenseSeed)
    : null;

  return {
    isExpenseModalOpen,
    editingExpense,
    isSavingExpense,
    deletingExpense,
    isDeletingExpense: deleteExpenseMutation.isPending,
    requestDeleteExpense: (expense: ExpenseItem) => {
      setViewingExpenseSeed(null);
      setDeletingExpense(expense);
    },
    cancelDeleteExpense: () => {
      if (!deleteExpenseMutation.isPending) setDeletingExpense(null);
    },
    confirmDeleteExpense,
    viewingExpense,
    isLoadingExpenseDetail:
      expenseDetailQuery.isFetching && Boolean(viewingExpenseSeed),
    openExpenseDetailModal: (expense: ExpenseItem) => {
      setViewingExpenseSeed(expense);
    },
    closeExpenseDetailModal: () => setViewingExpenseSeed(null),
    openCreateExpenseModal: () => {
      setEditingExpense(null);
      setIsExpenseModalOpen(true);
    },
    openEditExpenseModal: (expense: ExpenseItem) => {
      setViewingExpenseSeed(null);
      setEditingExpense(expense);
      setIsExpenseModalOpen(true);
    },
    closeExpenseModal: () => {
      if (!isSavingExpense) {
        setIsExpenseModalOpen(false);
        setEditingExpense(null);
      }
    },
    handleSaveExpense,
  };
}
