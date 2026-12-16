"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildClientPagination } from "@/components/ui/pagination";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";
import { useCategoriesQuery } from "@/hooks/queries/use-categories-query";
import { useExpensesQuery } from "@/hooks/queries/use-expenses-query";
import { useCategoryActions } from "@/hooks/expenses/use-category-actions";
import { useExpenseActions } from "@/hooks/expenses/use-expense-actions";
import type {
  CategoryItem,
  CategoryTypeFilter,
  ExpensesWorkspaceTab,
} from "@/types/category";
import {
  EXPENSES_PAGE_LIMIT,
  type ExpenseDateRange,
  type ExpenseScopeMode,
  type ExpenseTypeFilter,
  type GetExpensesParams,
} from "@/types/expense";

export function useExpensesPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { selectedDate } = useCalendarDateStore();
  const [prevSelectedDate, setPrevSelectedDate] = useState(selectedDate);
  const [activeTab, setActiveTab] =
    useState<ExpensesWorkspaceTab>("transactions");
  const [scopeMode, setScopeMode] = useState<ExpenseScopeMode>("day");
  const [dateRange, setDateRangeState] = useState<ExpenseDateRange>({
    startDate: "",
    endDate: "",
  });
  const [expenseTypeFilter, setExpenseTypeFilter] =
    useState<ExpenseTypeFilter>("ALL");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [expenseSearch, setExpenseSearch] = useState("");
  const [debouncedExpenseSearch, setDebouncedExpenseSearch] = useState("");
  const [expensePage, setExpensePage] = useState(1);

  const [categoryTypeFilter, setCategoryTypeFilter] =
    useState<CategoryTypeFilter>("ALL");
  const [categorySearch, setCategorySearch] = useState("");

  if (selectedDate !== prevSelectedDate) {
    setPrevSelectedDate(selectedDate);
    setExpensePage(1);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedExpenseSearch(expenseSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [expenseSearch]);

  const expenseListParams = useMemo<GetExpensesParams>(() => {
    const params: GetExpensesParams = {
      page: expensePage,
      limit: EXPENSES_PAGE_LIMIT,
    };
    if (scopeMode === "day") {
      params.date = selectedDate;
    } else if (scopeMode === "range") {
      if (dateRange.startDate) params.startDate = dateRange.startDate;
      if (dateRange.endDate) params.endDate = dateRange.endDate;
    }
    if (expenseTypeFilter !== "ALL") params.type = expenseTypeFilter;
    if (selectedCategoryId !== "all") params.categoryId = selectedCategoryId;
    if (debouncedExpenseSearch) params.search = debouncedExpenseSearch;
    return params;
  }, [
    expensePage,
    scopeMode,
    selectedDate,
    dateRange.startDate,
    dateRange.endDate,
    expenseTypeFilter,
    selectedCategoryId,
    debouncedExpenseSearch,
  ]);

  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);
  const expensesQuery = useExpensesQuery(expenseListParams, hasToken);

  const isCategoriesTab = activeTab === "categories";
  const allCategoriesQuery = useCategoriesQuery(
    undefined,
    hasToken && isCategoriesTab
  );
  const filteredCategoriesQuery = useCategoriesQuery(
    categoryTypeFilter === "ALL" ? undefined : { type: categoryTypeFilter },
    hasToken && isCategoriesTab && categoryTypeFilter !== "ALL"
  );

  const expenseActions = useExpenseActions(hasToken);
  const categoryActions = useCategoryActions({
    onDeletedCategory: (deletedId) => {
      if (selectedCategoryId === deletedId) setSelectedCategoryId("all");
    },
  });

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/expenses");
    }
  }, [isMounted, hasToken, router]);

  const allCategories = useMemo<CategoryItem[]>(() => {
    if (allCategoriesQuery.data) return allCategoriesQuery.data;
    return (dayQuery.data?.categories ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon || "",
      color: c.color || (c.type === "INCOME" ? "#10b981" : "#6366f1"),
      type: c.type === "INCOME" ? "INCOME" : "EXPENSE",
      status: c.status,
      createdAt: c.createdAt,
    }));
  }, [allCategoriesQuery.data, dayQuery.data]);

  const visibleCategories = useMemo(() => {
    const base =
      categoryTypeFilter === "ALL"
        ? allCategories
        : (filteredCategoriesQuery.data ?? []);
    const q = categorySearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((c) => c.name.toLowerCase().includes(q));
  }, [
    allCategories,
    filteredCategoriesQuery.data,
    categoryTypeFilter,
    categorySearch,
  ]);

  const categoryCounts = useMemo(() => {
    const income = allCategories.filter((c) => c.type === "INCOME").length;
    const expense = allCategories.filter((c) => c.type === "EXPENSE").length;
    return { total: allCategories.length, income, expense };
  }, [allCategories]);

  const expenses = useMemo(() => {
    const list = expensesQuery.data?.items ?? [];
    if (!expenseSearch.trim()) return list;
    const q = expenseSearch.trim().toLowerCase();
    return list.filter(
      (item) =>
        item.note.toLowerCase().includes(q) ||
        (item.category?.name || "").toLowerCase().includes(q)
    );
  }, [expensesQuery.data, expenseSearch]);

  const expensePagination = useMemo(
    () =>
      expensesQuery.data?.pagination ??
      buildClientPagination(expenses.length, expensePage, EXPENSES_PAGE_LIMIT),
    [expensesQuery.data, expenses.length, expensePage]
  );

  const summary = useMemo(() => {
    if (scopeMode === "day" && dayQuery.data?.summary) {
      return {
        expensesCount: dayQuery.data.summary.expensesCount,
        totalIncome: dayQuery.data.summary.totalIncome,
        totalExpense: dayQuery.data.summary.totalExpense,
        balance: dayQuery.data.summary.balance,
      };
    }
    const totalIncome = expenses
      .filter((e) => e.type === "INCOME")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalExpense = expenses
      .filter((e) => e.type !== "INCOME")
      .reduce((sum, e) => sum + e.amount, 0);
    return {
      expensesCount: expensePagination.total,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    };
  }, [scopeMode, dayQuery.data, expenses, expensePagination.total]);

  const handleRefresh = () => {
    dayQuery.refetch();
    expensesQuery.refetch();
    if (isCategoriesTab) {
      allCategoriesQuery.refetch();
      if (categoryTypeFilter !== "ALL") {
        filteredCategoriesQuery.refetch();
      }
    }
  };

  return {
    isCheckingAuth,
    selectedDate,
    activeTab,
    setActiveTab,
    scopeMode,
    setScopeMode: (mode: ExpenseScopeMode) => {
      if (mode === "range" && !dateRange.startDate && !dateRange.endDate) {
        setDateRangeState({
          startDate: `${selectedDate.slice(0, 7)}-01`,
          endDate: selectedDate,
        });
      }
      setScopeMode(mode);
      setExpensePage(1);
    },
    dateRange,
    setDateRange: (next: ExpenseDateRange) => {
      setDateRangeState(next);
      setExpensePage(1);
    },
    expenseTypeFilter,
    setExpenseTypeFilter: (next: ExpenseTypeFilter) => {
      setExpenseTypeFilter(next);
      setSelectedCategoryId("all");
      setExpensePage(1);
    },
    expenseSearch,
    setExpenseSearch: (val: string) => {
      setExpenseSearch(val);
      setExpensePage(1);
    },
    expenses,
    expensePagination,
    handleExpensePageChange: (nextPage: number) =>
      setExpensePage(Math.min(Math.max(1, nextPage), expensePagination.pages)),
    categories: allCategories,
    visibleCategories,
    categoryCounts,
    categoryTypeFilter,
    setCategoryTypeFilter,
    categorySearch,
    setCategorySearch,
    ...categoryActions,
    ...expenseActions,
    handleQuickCreateCategoryFromExpense: () => {
      expenseActions.closeExpenseModal();
      categoryActions.openCreateCategoryModal();
    },
    summary,
    selectedCategoryId,
    setSelectedCategoryId: (id: string) => {
      setSelectedCategoryId(id);
      setExpensePage(1);
    },
    isLoading:
      expensesQuery.isLoading && expensesQuery.fetchStatus !== "idle",
    isFetchingExpenses: expensesQuery.isFetching,
    isLoadingCategories:
      (allCategoriesQuery.isLoading &&
        allCategoriesQuery.fetchStatus !== "idle") ||
      (filteredCategoriesQuery.isLoading &&
        filteredCategoriesQuery.fetchStatus !== "idle"),
    isCategoriesError:
      allCategoriesQuery.isError || filteredCategoriesQuery.isError,
    categoriesErrorMessage:
      (filteredCategoriesQuery.error instanceof Error
        ? filteredCategoriesQuery.error.message
        : allCategoriesQuery.error instanceof Error
          ? allCategoriesQuery.error.message
          : undefined) || "Failed to load categories.",
    isFetchingAny:
      dayQuery.isFetching ||
      expensesQuery.isFetching ||
      allCategoriesQuery.isFetching ||
      filteredCategoriesQuery.isFetching,
    handleRefresh,
  };
}

export type UseExpensesPageReturn = ReturnType<typeof useExpensesPage>;
