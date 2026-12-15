"use client";

import { useEffect, useMemo, useState } from "react";
import { toVnDateInputValue } from "@/lib/date";
import type { CategoryItem } from "@/types/category";
import type {
  CreateExpensePayload,
  ExpenseItem,
  ExpenseType,
} from "@/types/expense";

interface UseExpenseEditorModalParams {
  open: boolean;
  expense?: ExpenseItem | null;
  defaultDate: string;
  categories: CategoryItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: CreateExpensePayload,
    existingId?: string
  ) => Promise<void>;
}

function toTransactionIso(dateKey: string): string {
  const trimmed = dateKey.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(`${trimmed}T12:00:00+07:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return new Date().toISOString();
}

export function useExpenseEditorModal({
  open,
  expense = null,
  defaultDate,
  categories,
  isSubmitting,
  onClose,
  onSubmit,
}: UseExpenseEditorModalParams) {
  const isEditing = Boolean(expense);
  const syncKey = open ? (expense?.id ?? `new-${defaultDate}`) : "closed";

  const initialType: ExpenseType =
    expense?.type?.toUpperCase() === "INCOME" ? "INCOME" : "EXPENSE";

  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  const [type, setType] = useState<ExpenseType>(initialType);
  const [amountInput, setAmountInput] = useState(
    expense ? String(expense.amount) : ""
  );
  const [categoryId, setCategoryId] = useState(expense?.categoryId ?? "");
  const [paymentMethod, setPaymentMethod] = useState(
    expense?.paymentMethod || "CASH"
  );
  const [dateInput, setDateInput] = useState(
    toVnDateInputValue(expense?.transactionDate) || defaultDate
  );
  const [note, setNote] = useState(expense?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (open) {
      const nextType: ExpenseType =
        expense?.type?.toUpperCase() === "INCOME" ? "INCOME" : "EXPENSE";
      const matchingCats = categories.filter((c) => c.type === nextType);
      setType(nextType);
      setAmountInput(expense ? String(expense.amount) : "");
      setCategoryId(expense?.categoryId ?? matchingCats[0]?.id ?? "");
      setPaymentMethod(expense?.paymentMethod || "CASH");
      setDateInput(toVnDateInputValue(expense?.transactionDate) || defaultDate);
      setNote(expense?.note ?? "");
      setError(null);
    }
  }

  const matchingCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const effectiveCategoryId = useMemo(() => {
    if (matchingCategories.some((c) => c.id === categoryId)) {
      return categoryId;
    }
    return matchingCategories[0]?.id ?? "";
  }, [matchingCategories, categoryId]);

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

  const parsedAmount = Number(amountInput.replace(/[^\d.]/g, ""));

  const handleTypeChange = (nextType: ExpenseType) => {
    setType(nextType);
    const nextMatching = categories.filter((c) => c.type === nextType);
    setCategoryId(nextMatching[0]?.id ?? "");
    if (error) setError(null);
  };

  const handleAmountChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, "");
    setAmountInput(cleaned);
    if (error) setError(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return;
    }
    if (!effectiveCategoryId) {
      setError(
        `Please create or select a ${type.toLowerCase()} category first.`
      );
      return;
    }
    if (!dateInput) {
      setError("Please select a transaction date.");
      return;
    }

    setError(null);
    try {
      await onSubmit(
        {
          amount: parsedAmount,
          type,
          categoryId: effectiveCategoryId,
          note: note.trim() || undefined,
          paymentMethod,
          transactionDate: toTransactionIso(dateInput),
        },
        expense?.id
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : isEditing
            ? "Failed to update transaction."
            : "Failed to create transaction."
      );
    }
  };

  return {
    isEditing,
    type,
    amountInput,
    parsedAmount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
    categoryId: effectiveCategoryId,
    matchingCategories,
    paymentMethod,
    dateInput,
    note,
    error,
    setCategoryId,
    setPaymentMethod,
    setDateInput,
    setNote,
    handleTypeChange,
    handleAmountChange,
    handleFormSubmit,
  };
}
