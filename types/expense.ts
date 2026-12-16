import type { PaginationMeta } from "@/components/ui/pagination";
import type { ApiCalendarExpense, CalendarExpenseItem } from "@/types/calendar";
import type { CategoryType } from "@/types/category";

export type ExpenseType = CategoryType;
export type ExpenseTypeFilter = "ALL" | ExpenseType;
export type ExpenseScopeMode = "day" | "range" | "all";

export interface ExpenseDateRange {
  startDate: string;
  endDate: string;
}

export const EXPENSES_PAGE_LIMIT = 20;

export type PaymentMethod =
  | "CASH"
  | "CARD"
  | "BANK_TRANSFER"
  | "E_WALLET"
  | "OTHER";

export interface GetExpensesParams {
  page?: number;
  limit?: number;
  type?: ExpenseType;
  categoryId?: string;
  paymentMethod?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  status?: string;
}

export interface GetExpensesResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarExpense[];
  pagination?: Partial<PaginationMeta>;
}

export interface PaginatedExpensesResult {
  items: CalendarExpenseItem[];
  pagination: PaginationMeta;
}

export interface CreateExpensePayload {
  amount: number;
  type: ExpenseType;
  categoryId: string;
  note?: string;
  paymentMethod?: string;
  transactionDate: string;
}

export type UpdateExpensePayload = Partial<CreateExpensePayload>;

export interface ExpenseMutationResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarExpense;
}

export type ComparisonTrend = "UP" | "DOWN" | "SAME";

export interface MetricComparison {
  current: number;
  previous: number;
  difference: number;
  percentageChange: number | null;
  trend: ComparisonTrend;
}

export interface ExpenseDashboardComparison {
  previousMonth: number;
  previousYear: number;
  income: MetricComparison;
  expense: MetricComparison;
  balance: MetricComparison;
}

export interface GetExpenseDashboardParams {
  month?: number;
  year?: number;
}

export interface ExpenseDashboardSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  allTimeIncome: number;
  allTimeExpense: number;
  allTimeBalance: number;
}

export interface ExpenseDailyHistoryPoint {
  date: string;
  income: number;
  expense: number;
}

export interface ApiExpenseDashboardData {
  month?: number;
  year?: number;
  summary?: Partial<ExpenseDashboardSummary>;
  comparison?: Partial<ExpenseDashboardComparison>;
  recentTransactions?: ApiCalendarExpense[];
  dailyHistory?: ExpenseDailyHistoryPoint[];
}

export interface ExpenseDashboardResponse {
  success?: boolean;
  message?: string;
  data?: ApiExpenseDashboardData;
}

export interface ExpenseDashboardData {
  month: number;
  year: number;
  summary: ExpenseDashboardSummary;
  comparison?: ExpenseDashboardComparison;
  recentTransactions: CalendarExpenseItem[];
  dailyHistory: ExpenseDailyHistoryPoint[];
}

export interface CategoryStatisticItem {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  totalAmount: number;
  percentage: number;
  previousAmount?: number;
  difference?: number;
  percentageChange?: number | null;
  trend?: ComparisonTrend;
}

export interface CategoryStatisticsComparison {
  currentTotal: number;
  previousTotal: number;
  difference: number;
  percentageChange: number | null;
  trend: ComparisonTrend;
  previousMonth?: number;
  previousYear?: number;
}

export interface GetCategoryStatisticsParams {
  type?: ExpenseType;
  month?: number;
  year?: number;
  startDate?: string;
  endDate?: string;
}

export interface ApiCategoryStatisticRaw {
  categoryId?: string;
  categoryName?: string;
  color?: string;
  icon?: string;
  totalAmount?: number;
  percentage?: number;
  previousAmount?: number;
  difference?: number;
  percentageChange?: number | null;
  trend?: string;
}

export interface CategoryStatisticsResponse {
  success?: boolean;
  message?: string;
  total?: number;
  month?: number;
  year?: number;
  comparison?: Partial<CategoryStatisticsComparison>;
  data?:
    | ApiCategoryStatisticRaw[]
    | {
        total?: number;
        month?: number;
        year?: number;
        comparison?: Partial<CategoryStatisticsComparison>;
        data?: ApiCategoryStatisticRaw[];
      };
}

export interface CategoryStatisticsResult {
  total: number;
  month?: number;
  year?: number;
  comparison?: CategoryStatisticsComparison;
  items: CategoryStatisticItem[];
}

export type ExpenseItem = CalendarExpenseItem;

export const PAYMENT_METHOD_OPTIONS: Array<{
  value: PaymentMethod;
  label: string;
}> = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "E_WALLET", label: "E-Wallet" },
  { value: "OTHER", label: "Other" },
];

export function formatPaymentMethodLabel(method?: string): string {
  if (!method) return "";
  const upper = method.toUpperCase();
  if (upper === "CREDIT_CARD") return "Card";
  const match = PAYMENT_METHOD_OPTIONS.find((opt) => opt.value === upper);
  return match ? match.label : method;
}
