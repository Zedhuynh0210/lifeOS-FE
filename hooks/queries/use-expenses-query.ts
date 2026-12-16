"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import {
  CALENDAR_DAY_QUERY_KEY,
  CALENDAR_MONTH_QUERY_KEY,
} from "@/hooks/queries/use-calendar-query";
import { expenseService } from "@/services/expense";
import type {
  CategoryStatisticsResult,
  CreateExpensePayload,
  ExpenseDashboardData,
  GetCategoryStatisticsParams,
  GetExpenseDashboardParams,
  GetExpensesParams,
  PaginatedExpensesResult,
  UpdateExpensePayload,
} from "@/types/expense";

export const EXPENSES_QUERY_KEY = ["expenses"] as const;
export const EXPENSE_DETAIL_QUERY_KEY = ["expense-detail"] as const;
export const EXPENSE_DASHBOARD_QUERY_KEY = ["expense-dashboard"] as const;
export const EXPENSE_CATEGORY_STATS_QUERY_KEY = [
  "expense-category-statistics",
] as const;

export function useExpensesQuery(params?: GetExpensesParams, enabled = true) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const normalizedParams: GetExpensesParams = {
    page,
    limit,
    ...(params?.type ? { type: params.type } : {}),
    ...(params?.categoryId ? { categoryId: params.categoryId } : {}),
    ...(params?.paymentMethod ? { paymentMethod: params.paymentMethod } : {}),
    ...(params?.date ? { date: params.date } : {}),
    ...(params?.startDate ? { startDate: params.startDate } : {}),
    ...(params?.endDate ? { endDate: params.endDate } : {}),
    ...(params?.search?.trim() ? { search: params.search.trim() } : {}),
    ...(params?.status ? { status: params.status } : {}),
  };

  return useQuery<PaginatedExpensesResult>({
    queryKey: [...EXPENSES_QUERY_KEY, normalizedParams],
    queryFn: () => expenseService.getExpenses(normalizedParams),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useExpenseDetailQuery(id?: string | null, enabled = true) {
  return useQuery({
    queryKey: [...EXPENSE_DETAIL_QUERY_KEY, id ?? ""],
    queryFn: () => expenseService.getExpenseById(id!),
    enabled: enabled && Boolean(id),
    staleTime: 30 * 1000,
  });
}

export function useExpenseDashboardQuery(
  params?: GetExpenseDashboardParams,
  enabled = true
) {
  const normalizedParams: GetExpenseDashboardParams = {
    ...(params?.month ? { month: params.month } : {}),
    ...(params?.year ? { year: params.year } : {}),
  };

  return useQuery<ExpenseDashboardData>({
    queryKey: [...EXPENSE_DASHBOARD_QUERY_KEY, normalizedParams],
    queryFn: () => expenseService.getExpenseDashboard(normalizedParams),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useExpenseCategoryStatsQuery(
  params?: GetCategoryStatisticsParams,
  enabled = true
) {
  const normalizedParams: GetCategoryStatisticsParams = {
    type: params?.type ?? "EXPENSE",
    ...(params?.month ? { month: params.month } : {}),
    ...(params?.year ? { year: params.year } : {}),
    ...(!params?.month && params?.startDate
      ? { startDate: params.startDate }
      : {}),
    ...(!params?.month && params?.endDate ? { endDate: params.endDate } : {}),
  };

  return useQuery<CategoryStatisticsResult>({
    queryKey: [...EXPENSE_CATEGORY_STATS_QUERY_KEY, normalizedParams],
    queryFn: () => expenseService.getCategoryStatistics(normalizedParams),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function invalidateExpenseQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: EXPENSE_DETAIL_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: EXPENSE_DASHBOARD_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: EXPENSE_CATEGORY_STATS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
}

export function useCreateExpenseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateExpensePayload) =>
      expenseService.createExpense(payload),
    onSuccess: () => {
      invalidateExpenseQueries(queryClient);
    },
  });
}

export interface UpdateExpenseVariables {
  id: string;
  payload: UpdateExpensePayload;
}

export function useUpdateExpenseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateExpenseVariables) =>
      expenseService.updateExpense(id, payload),
    onSuccess: () => {
      invalidateExpenseQueries(queryClient);
    },
  });
}
