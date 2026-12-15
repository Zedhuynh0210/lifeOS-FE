"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CALENDAR_DAY_QUERY_KEY,
  CALENDAR_MONTH_QUERY_KEY,
} from "@/hooks/queries/use-calendar-query";
import { categoryService } from "@/services/category";
import type {
  CategoryItem,
  CreateCategoryPayload,
  GetCategoriesParams,
  UpdateCategoryPayload,
} from "@/types/category";

export const CATEGORIES_QUERY_KEY = ["categories"] as const;

export function useCategoriesQuery(
  params?: GetCategoriesParams,
  enabled = true
) {
  const normalizedParams: GetCategoriesParams = {
    ...(params?.type ? { type: params.type } : {}),
  };

  return useQuery<CategoryItem[]>({
    queryKey: [...CATEGORIES_QUERY_KEY, normalizedParams],
    queryFn: () => categoryService.getCategories(normalizedParams),
    enabled,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

function invalidateCategoryQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_MONTH_QUERY_KEY });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) =>
      categoryService.createCategory(payload),
    onSuccess: () => {
      invalidateCategoryQueries(queryClient);
    },
  });
}

export interface UpdateCategoryVariables {
  id: string;
  payload: UpdateCategoryPayload;
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateCategoryVariables) =>
      categoryService.updateCategory(id, payload),
    onSuccess: () => {
      invalidateCategoryQueries(queryClient);
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryService.deleteCategory(id),
    onSuccess: (_data, id) => {
      queryClient.setQueriesData<CategoryItem[]>(
        { queryKey: CATEGORIES_QUERY_KEY },
        (prev) => (Array.isArray(prev) ? prev.filter((c) => c.id !== id) : prev)
      );
      invalidateCategoryQueries(queryClient);
    },
  });
}
