import type { PaginationMeta } from "@/components/ui/pagination";
import type { ApiCalendarExpense, CalendarExpenseItem } from "@/types/calendar";
import type { CategoryType } from "@/types/category";

export type ExpenseType = CategoryType;
export type ExpenseTypeFilter = "ALL" | ExpenseType;
export type ExpenseScopeMode = "day" | "all";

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
