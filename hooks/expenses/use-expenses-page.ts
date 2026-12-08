"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";

export function useExpensesPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { selectedDate } = useCalendarDateStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/expenses");
    }
  }, [isMounted, hasToken, router]);

  const rawExpenses = useMemo(
    () => dayQuery.data?.expenses ?? [],
    [dayQuery.data]
  );
  const categories = useMemo(
    () => dayQuery.data?.categories ?? [],
    [dayQuery.data]
  );

  const expenses = useMemo(() => {
    if (selectedCategoryId === "all") return rawExpenses;
    return rawExpenses.filter((e) => e.categoryId === selectedCategoryId);
  }, [rawExpenses, selectedCategoryId]);

  const summary = useMemo(
    () => ({
      expensesCount: dayQuery.data?.summary.expensesCount ?? rawExpenses.length,
      totalIncome: dayQuery.data?.summary.totalIncome ?? 0,
      totalExpense: dayQuery.data?.summary.totalExpense ?? 0,
      balance: dayQuery.data?.summary.balance ?? 0,
    }),
    [dayQuery.data, rawExpenses.length]
  );

  return {
    isCheckingAuth,
    selectedDate,
    expenses,
    categories,
    summary,
    selectedCategoryId,
    setSelectedCategoryId,
    isLoading: dayQuery.isLoading && dayQuery.fetchStatus !== "idle",
  };
}

export type UseExpensesPageReturn = ReturnType<typeof useExpensesPage>;
