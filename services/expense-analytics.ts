import apiClient from "@/lib/axios";
import { mapCalendarExpense } from "@/services/calendar-mappers";
import type {
  ApiCategoryStatisticRaw,
  CategoryStatisticItem,
  CategoryStatisticsComparison,
  CategoryStatisticsResponse,
  CategoryStatisticsResult,
  ComparisonTrend,
  ExpenseDashboardComparison,
  ExpenseDashboardData,
  ExpenseDashboardResponse,
  GetCategoryStatisticsParams,
  GetExpenseDashboardParams,
  MetricComparison,
} from "@/types/expense";

export function toVnStartOfDayIso(dateStr: string): string {
  const trimmed = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(`${trimmed}T00:00:00.000+07:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return trimmed;
}

export function toVnEndOfDayIso(dateStr: string): string {
  const trimmed = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(`${trimmed}T23:59:59.999+07:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return trimmed;
}

function normalizeTrend(raw?: string, diff = 0): ComparisonTrend {
  const upper = (raw || "").toUpperCase();
  if (upper === "UP" || upper === "DOWN" || upper === "SAME") return upper;
  if (diff > 0) return "UP";
  if (diff < 0) return "DOWN";
  return "SAME";
}

function parseMetricComparison(
  raw?: Partial<MetricComparison>
): MetricComparison | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const current = Number(raw.current ?? 0);
  const previous = Number(raw.previous ?? 0);
  const difference = Number(raw.difference ?? current - previous);
  const percentageChange =
    raw.percentageChange === null || raw.percentageChange === undefined
      ? null
      : Number(raw.percentageChange);
  return {
    current,
    previous,
    difference,
    percentageChange:
      percentageChange !== null && Number.isFinite(percentageChange)
        ? percentageChange
        : null,
    trend: normalizeTrend(raw.trend, difference),
  };
}

function getPreviousMonthYear(month: number, year: number) {
  return month <= 1
    ? { previousMonth: 12, previousYear: year - 1 }
    : { previousMonth: month - 1, previousYear: year };
}

function parseDashboardComparison(
  raw: Partial<ExpenseDashboardComparison> | undefined,
  month: number,
  year: number
): ExpenseDashboardComparison | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const income = parseMetricComparison(raw.income);
  const expense = parseMetricComparison(raw.expense);
  const balance = parseMetricComparison(raw.balance);
  if (!income && !expense && !balance) return undefined;

  const fallbackPrev = getPreviousMonthYear(month, year);
  const emptyMetric: MetricComparison = {
    current: 0,
    previous: 0,
    difference: 0,
    percentageChange: 0,
    trend: "SAME",
  };
  return {
    previousMonth: Number(raw.previousMonth ?? fallbackPrev.previousMonth),
    previousYear: Number(raw.previousYear ?? fallbackPrev.previousYear),
    income: income ?? emptyMetric,
    expense: expense ?? emptyMetric,
    balance: balance ?? emptyMetric,
  };
}

function parseCategoryComparison(
  raw: Partial<CategoryStatisticsComparison> | undefined,
  month?: number,
  year?: number
): CategoryStatisticsComparison | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const currentTotal = Number(raw.currentTotal ?? 0);
  const previousTotal = Number(raw.previousTotal ?? 0);
  const difference = Number(raw.difference ?? currentTotal - previousTotal);
  const pct =
    raw.percentageChange === null || raw.percentageChange === undefined
      ? null
      : Number(raw.percentageChange);
  const fallbackPrev =
    month && year ? getPreviousMonthYear(month, year) : undefined;

  return {
    currentTotal,
    previousTotal,
    difference,
    percentageChange: pct !== null && Number.isFinite(pct) ? pct : null,
    trend: normalizeTrend(raw.trend, difference),
    previousMonth:
      raw.previousMonth !== undefined
        ? Number(raw.previousMonth)
        : fallbackPrev?.previousMonth,
    previousYear:
      raw.previousYear !== undefined
        ? Number(raw.previousYear)
        : fallbackPrev?.previousYear,
  };
}

export const expenseAnalyticsService = {
  async getExpenseDashboard(
    params?: GetExpenseDashboardParams
  ): Promise<ExpenseDashboardData> {
    const queryParams: Record<string, number> = {};
    if (params?.month) queryParams.month = params.month;
    if (params?.year) queryParams.year = params.year;

    const response = await apiClient.get<ExpenseDashboardResponse>(
      "expenses/dashboard",
      { params: queryParams }
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(payload.message || "Failed to fetch expense dashboard");
    }

    const now = new Date();
    const raw = payload?.data ?? {};
    const month = Number(raw.month ?? params?.month ?? now.getMonth() + 1);
    const year = Number(raw.year ?? params?.year ?? now.getFullYear());

    const totalIncome = Number(raw.summary?.totalIncome ?? 0);
    const totalExpense = Number(raw.summary?.totalExpense ?? 0);
    const balance = Number(
      raw.summary?.balance ?? totalIncome - totalExpense
    );
    const allTimeIncome = Number(raw.summary?.allTimeIncome ?? totalIncome);
    const allTimeExpense = Number(raw.summary?.allTimeExpense ?? totalExpense);
    const allTimeBalance = Number(
      raw.summary?.allTimeBalance ?? allTimeIncome - allTimeExpense
    );

    const recentTransactions = Array.isArray(raw.recentTransactions)
      ? raw.recentTransactions
          .filter((item) => Boolean(item?._id))
          .map(mapCalendarExpense)
      : [];

    const dailyHistory = Array.isArray(raw.dailyHistory)
      ? raw.dailyHistory.map((point) => ({
          date: String(point.date || ""),
          income: Number(point.income ?? 0),
          expense: Number(point.expense ?? 0),
        }))
      : [];

    return {
      month,
      year,
      summary: {
        totalIncome,
        totalExpense,
        balance,
        allTimeIncome,
        allTimeExpense,
        allTimeBalance,
      },
      comparison: parseDashboardComparison(raw.comparison, month, year),
      recentTransactions,
      dailyHistory,
    };
  },

  async getCategoryStatistics(
    params?: GetCategoryStatisticsParams
  ): Promise<CategoryStatisticsResult> {
    const queryParams: Record<string, string | number> = {};
    if (params?.type) queryParams.type = params.type;
    if (params?.month) queryParams.month = params.month;
    if (params?.year) queryParams.year = params.year;
    if (!params?.month && params?.startDate) {
      queryParams.startDate = toVnStartOfDayIso(params.startDate);
    }
    if (!params?.month && params?.endDate) {
      queryParams.endDate = toVnEndOfDayIso(params.endDate);
    }

    const response = await apiClient.get<CategoryStatisticsResponse>(
      "expenses/category-statistics",
      { params: queryParams }
    );
    const payload = response.data;
    if (payload?.success === false) {
      throw new Error(
        payload.message || "Failed to fetch category statistics"
      );
    }

    const nested =
      payload?.data && !Array.isArray(payload.data) ? payload.data : undefined;
    const rawItems: ApiCategoryStatisticRaw[] = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(nested?.data)
        ? nested.data
        : [];

    const items: CategoryStatisticItem[] = rawItems.map((item, idx) => {
      const totalAmount = Number(item.totalAmount ?? 0);
      const hasComparison =
        item.previousAmount !== undefined ||
        item.difference !== undefined ||
        item.trend !== undefined;
      const previousAmount = hasComparison
        ? Number(item.previousAmount ?? 0)
        : undefined;
      const difference = hasComparison
        ? Number(item.difference ?? totalAmount - (previousAmount ?? 0))
        : undefined;
      const pct =
        item.percentageChange === null || item.percentageChange === undefined
          ? null
          : Number(item.percentageChange);

      return {
        categoryId: String(item.categoryId || `cat-${idx}`),
        categoryName: item.categoryName || "Uncategorized",
        color: item.color || "#6366F1",
        icon: item.icon || "",
        totalAmount,
        percentage: Number(item.percentage ?? 0),
        ...(hasComparison
          ? {
              previousAmount,
              difference,
              percentageChange:
                pct !== null && Number.isFinite(pct) ? pct : null,
              trend: normalizeTrend(item.trend, difference ?? 0),
            }
          : {}),
      };
    });

    const month = Number(nested?.month ?? payload?.month ?? params?.month ?? 0) || undefined;
    const year = Number(nested?.year ?? payload?.year ?? params?.year ?? 0) || undefined;
    const fallbackTotal = items.reduce((sum, i) => sum + i.totalAmount, 0);

    return {
      total: Number(nested?.total ?? payload?.total ?? fallbackTotal),
      month,
      year,
      comparison: parseCategoryComparison(
        nested?.comparison ?? payload?.comparison,
        month,
        year
      ),
      items,
    };
  },
};
