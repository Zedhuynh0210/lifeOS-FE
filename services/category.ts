import apiClient from "@/lib/axios";
import type {
  ApiCategory,
  CategoryItem,
  CategoryMutationResponse,
  CategoryType,
  CreateCategoryPayload,
  GetCategoriesParams,
  GetCategoriesResponse,
  UpdateCategoryPayload,
} from "@/types/category";

export function mapApiCategory(raw: ApiCategory): CategoryItem {
  const normalizedType: CategoryType =
    (raw.type || "EXPENSE").toUpperCase() === "INCOME" ? "INCOME" : "EXPENSE";

  return {
    id: raw._id,
    userId: raw.userId,
    name: raw.name,
    icon: raw.icon || "",
    color: raw.color || (normalizedType === "INCOME" ? "#10b981" : "#6366f1"),
    type: normalizedType,
    status: (raw.status || "ACTIVE").toUpperCase(),
    purgedAt: raw.purgedAt ?? null,
    createdAt: raw.createdAt,
  };
}

export const categoryService = {
  async getCategories(params?: GetCategoriesParams): Promise<CategoryItem[]> {
    const queryParams: Record<string, string> = {};
    if (params?.type) {
      queryParams.type = params.type;
    }

    const response = await apiClient.get<GetCategoriesResponse | ApiCategory[]>(
      "categories",
      { params: queryParams }
    );
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch categories");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    return rawList
      .filter((item) => {
        if (!item?._id) return false;
        const status = (item.status || "ACTIVE").toUpperCase();
        return (
          status !== "DELETED" &&
          status !== "PURGED" &&
          !item.deletedAt &&
          !item.purgedAt
        );
      })
      .map(mapApiCategory);
  },

  async createCategory(
    payload: CreateCategoryPayload
  ): Promise<CategoryItem | null> {
    const body: CreateCategoryPayload = {
      name: payload.name.trim(),
      type: payload.type,
      ...(payload.icon?.trim() ? { icon: payload.icon.trim() } : {}),
      ...(payload.color?.trim() ? { color: payload.color.trim() } : {}),
    };

    const response = await apiClient.post<
      CategoryMutationResponse | ApiCategory
    >("categories", body);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to create category");
      }
      return resData.data?._id ? mapApiCategory(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiCategory(resData as ApiCategory);
    }

    return null;
  },

  async updateCategory(
    id: string,
    payload: UpdateCategoryPayload
  ): Promise<CategoryItem | null> {
    const body: UpdateCategoryPayload = {
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.type !== undefined ? { type: payload.type } : {}),
      ...(payload.icon !== undefined ? { icon: payload.icon.trim() } : {}),
      ...(payload.color !== undefined ? { color: payload.color.trim() } : {}),
    };

    const response = await apiClient.put<
      CategoryMutationResponse | ApiCategory
    >(`categories/${encodeURIComponent(id)}`, body);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to update category");
      }
      return resData.data?._id ? mapApiCategory(resData.data) : null;
    }

    if (resData && typeof resData === "object" && "_id" in resData) {
      return mapApiCategory(resData as ApiCategory);
    }

    return null;
  },

  async deleteCategory(id: string): Promise<void> {
    const response = await apiClient.delete<CategoryMutationResponse>(
      `categories/${encodeURIComponent(id)}`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(resData.message || "Failed to delete category");
    }
  },
};
