"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import {
  CALENDAR_DAY_QUERY_KEY,
  CALENDAR_MONTH_QUERY_KEY,
} from "@/hooks/queries/use-calendar-query";
import {
  EXPENSE_CATEGORY_STATS_QUERY_KEY,
  EXPENSE_DASHBOARD_QUERY_KEY,
  EXPENSE_DETAIL_QUERY_KEY,
  EXPENSES_QUERY_KEY,
} from "@/hooks/queries/use-expenses-query";
import { expenseService } from "@/services/expense";
import type { PaginatedExpensesResult } from "@/types/expense";

export const DELETED_EXPENSES_QUERY_KEY = ["expenses-deleted"] as const;

function removeExpenseFromPaginated(
  queryClient: ReturnType<typeof useQueryClient>,
  queryKey: QueryKey,
  id: string
) {
  queryClient.setQueriesData<PaginatedExpensesResult>({ queryKey }, (prev) => {
    if (!prev || !Array.isArray(prev.items)) return prev;
    const nextItems = prev.items.filter((e) => e.id !== id);
    if (nextItems.length === prev.items.length) return prev;
    const total = Math.max(0, prev.pagination.total - 1);
    return {
      items: nextItems,
      pagination: {
        ...prev.pagination,
        total,
        pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
      },
    };
  });
}

function invalidateAllExpenseTrashQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: DELETED_EXPENSES_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: EXPENSE_DETAIL_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: EXPENSE_DASHBOARD_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: EXPENSE_CATEGORY_STATS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
}

export function useDeletedExpensesQuery(
  page = 1,
  limit = DEFAULT_PAGE_LIMIT,
  enabled = true
) {
  return useQuery<PaginatedExpensesResult>({
    queryKey: [...DELETED_EXPENSES_QUERY_KEY, { page, limit }],
    queryFn: () => expenseService.getDeletedExpenses(page, limit),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useDeleteExpenseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => expenseService.deleteExpense(id),
    onSuccess: (_data, id) => {
      removeExpenseFromPaginated(queryClient, EXPENSES_QUERY_KEY, id);
      invalidateAllExpenseTrashQueries(queryClient);
    },
  });
}

export function useRestoreExpenseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => expenseService.restoreExpense(id),
    onSuccess: (_data, id) => {
      removeExpenseFromPaginated(queryClient, DELETED_EXPENSES_QUERY_KEY, id);
      invalidateAllExpenseTrashQueries(queryClient);
    },
  });
}

export function usePurgeExpenseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => expenseService.purgeExpense(id),
    onSuccess: (_data, id) => {
      removeExpenseFromPaginated(queryClient, DELETED_EXPENSES_QUERY_KEY, id);
      invalidateAllExpenseTrashQueries(queryClient);
    },
  });
}
