import apiClient from "@/lib/axios";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import { mapCalendarExpense } from "@/services/calendar-mappers";
import {
  expenseAnalyticsService,
  toVnEndOfDayIso,
  toVnStartOfDayIso,
} from "@/services/expense-analytics";
import type { ApiCalendarExpense, CalendarExpenseItem } from "@/types/calendar";
import type {
  CreateExpensePayload,
  ExpenseMutationResponse,
  GetExpensesParams,
  GetExpensesResponse,
  PaginatedExpensesResult,
  UpdateExpensePayload,
} from "@/types/expense";

function extractExpenseResponse(
  resData: ExpenseMutationResponse | ApiCalendarExpense,
  fallbackError: string
): CalendarExpenseItem | null {
  if (resData && typeof resData === "object" && "success" in resData) {
    if (resData.success === false) {
      throw new Error(resData.message || fallbackError);
    }
    return resData.data?._id ? mapCalendarExpense(resData.data) : null;
  }

  if (resData && typeof resData === "object" && "_id" in resData) {
    return mapCalendarExpense(resData as ApiCalendarExpense);
  }

  return null;
}

export const expenseService = {
  async getExpenses(
    params?: GetExpensesParams
  ): Promise<PaginatedExpensesResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const queryParams: Record<string, string | number> = { page, limit };

    if (params?.type) queryParams.type = params.type;
    if (params?.categoryId) queryParams.categoryId = params.categoryId;
    if (params?.paymentMethod) queryParams.paymentMethod = params.paymentMethod;
    if (params?.date) queryParams.date = params.date;
    if (params?.startDate) {
      queryParams.startDate = toVnStartOfDayIso(params.startDate);
    }
    if (params?.endDate) {
      queryParams.endDate = toVnEndOfDayIso(params.endDate);
    }
    if (params?.search?.trim()) queryParams.search = params.search.trim();
    if (params?.status) queryParams.status = params.status;

    const response = await apiClient.get<
      GetExpensesResponse | ApiCalendarExpense[]
    >("expenses", { params: queryParams });
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch transactions");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const wantDeleted = (params?.status || "").toUpperCase() === "DELETED";
    const items = rawList
      .filter((item) => {
        if (!item?._id) return false;
        const status = (item.status || "ACTIVE").toUpperCase();
        if (status === "PURGED") return false;
        if (wantDeleted) return status === "DELETED" || Boolean(item.deletedAt);
        return status !== "DELETED" && !item.deletedAt;
      })
      .map(mapCalendarExpense);

    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async getExpenseById(id: string): Promise<CalendarExpenseItem | null> {
    const response = await apiClient.get<
      ExpenseMutationResponse | ApiCalendarExpense
    >(`expenses/${encodeURIComponent(id)}`);
    return extractExpenseResponse(
      response.data,
      "Failed to fetch transaction details"
    );
  },

  async createExpense(
    payload: CreateExpensePayload
  ): Promise<CalendarExpenseItem | null> {
    const body: CreateExpensePayload = {
      amount: Number(payload.amount),
      type: payload.type,
      categoryId: payload.categoryId,
      ...(payload.note?.trim() ? { note: payload.note.trim() } : {}),
      ...(payload.paymentMethod?.trim()
        ? { paymentMethod: payload.paymentMethod.trim() }
        : {}),
      transactionDate: payload.transactionDate,
    };

    const response = await apiClient.post<
      ExpenseMutationResponse | ApiCalendarExpense
    >("expenses", body);

    return extractExpenseResponse(response.data, "Failed to create transaction");
  },

  async updateExpense(
    id: string,
    payload: UpdateExpensePayload
  ): Promise<CalendarExpenseItem | null> {
    const body: UpdateExpensePayload = {
      ...(payload.amount !== undefined ? { amount: Number(payload.amount) } : {}),
      ...(payload.type !== undefined ? { type: payload.type } : {}),
      ...(payload.categoryId !== undefined
        ? { categoryId: payload.categoryId }
        : {}),
      ...(payload.note !== undefined ? { note: payload.note.trim() } : {}),
      ...(payload.paymentMethod !== undefined
        ? { paymentMethod: payload.paymentMethod.trim() }
        : {}),
      ...(payload.transactionDate !== undefined
        ? { transactionDate: payload.transactionDate }
        : {}),
    };

    const response = await apiClient.put<
      ExpenseMutationResponse | ApiCalendarExpense
    >(`expenses/${encodeURIComponent(id)}`, body);

    return extractExpenseResponse(response.data, "Failed to update transaction");
  },

  async getDeletedExpenses(
    page = 1,
    limit = DEFAULT_PAGE_LIMIT
  ): Promise<PaginatedExpensesResult> {
    return this.getExpenses({ status: "DELETED", page, limit });
  },

  async deleteExpense(id: string): Promise<CalendarExpenseItem | null> {
    const response = await apiClient.delete<
      ExpenseMutationResponse | ApiCalendarExpense
    >(`expenses/${encodeURIComponent(id)}`);
    return extractExpenseResponse(response.data, "Failed to delete transaction");
  },

  async restoreExpense(id: string): Promise<CalendarExpenseItem | null> {
    const response = await apiClient.patch<
      ExpenseMutationResponse | ApiCalendarExpense
    >(`expenses/${encodeURIComponent(id)}/restore`);
    return extractExpenseResponse(
      response.data,
      "Failed to restore transaction"
    );
  },

  async purgeExpense(id: string): Promise<void> {
    const response = await apiClient.delete<ExpenseMutationResponse>(
      `expenses/${encodeURIComponent(id)}/purge`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(
        resData.message || "Failed to permanently delete transaction"
      );
    }
  },

  getExpenseDashboard: expenseAnalyticsService.getExpenseDashboard,
  getCategoryStatistics: expenseAnalyticsService.getCategoryStatistics,
};
