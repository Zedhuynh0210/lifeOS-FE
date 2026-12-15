export type CategoryType = "INCOME" | "EXPENSE";
export type CategoryTypeFilter = "ALL" | CategoryType;
export type ExpensesWorkspaceTab = "transactions" | "categories";

export type CategoryIconKey =
  | "utensils"
  | "coffee"
  | "car"
  | "home"
  | "shopping"
  | "health"
  | "entertainment"
  | "bills"
  | "wallet"
  | "briefcase"
  | "trending"
  | "gift"
  | "sparkles"
  | "tag";

export interface ApiCategory {
  _id: string;
  userId?: string;
  name: string;
  icon?: string;
  color?: string;
  type?: string;
  status?: string;
  purgedAt?: string | null;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryItem {
  id: string;
  userId?: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  status: string;
  purgedAt?: string | null;
  createdAt?: string;
}

export interface GetCategoriesParams {
  type?: CategoryType;
}

export interface GetCategoriesResponse {
  success?: boolean;
  message?: string;
  data?: ApiCategory[];
}

export interface CreateCategoryPayload {
  name: string;
  type: CategoryType;
  icon?: string;
  color?: string;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export interface CategoryMutationResponse {
  success?: boolean;
  message?: string;
  data?: ApiCategory;
}

export const CATEGORY_COLOR_PALETTE = [
  { name: "Emerald", hex: "#10B981" },
  { name: "Indigo", hex: "#6366F1" },
  { name: "Rose", hex: "#F43F5E" },
  { name: "Amber", hex: "#F59E0B" },
  { name: "Sky", hex: "#0EA5E9" },
  { name: "Violet", hex: "#8B5CF6" },
  { name: "Orange", hex: "#F97316" },
  { name: "Teal", hex: "#14B8A6" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Slate", hex: "#64748B" },
] as const;

export const CATEGORY_ICON_OPTIONS: Array<{
  key: CategoryIconKey;
  label: string;
}> = [
  { key: "utensils", label: "Dining" },
  { key: "coffee", label: "Cafe" },
  { key: "car", label: "Transport" },
  { key: "home", label: "Housing" },
  { key: "shopping", label: "Shopping" },
  { key: "health", label: "Health" },
  { key: "entertainment", label: "Fun" },
  { key: "bills", label: "Bills" },
  { key: "wallet", label: "Wallet" },
  { key: "briefcase", label: "Salary" },
  { key: "trending", label: "Invest" },
  { key: "gift", label: "Bonus" },
  { key: "sparkles", label: "Other" },
  { key: "tag", label: "Tag" },
];
