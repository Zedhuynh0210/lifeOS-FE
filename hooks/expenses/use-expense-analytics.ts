"use client";

import { useState } from "react";
import { getVnDateKey } from "@/lib/date";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import {
  useExpenseCategoryStatsQuery,
  useExpenseDashboardQuery,
} from "@/hooks/queries/use-expenses-query";
import type { ExpenseType } from "@/types/expense";

export function parseMonthYearFromDateKey(dateKey: string): {
  month: number;
  year: number;
} {
  const [yearStr, monthStr] = dateKey.split("-");
  const now = new Date();
  return {
    year: Number(yearStr) || now.getFullYear(),
    month: Number(monthStr) || now.getMonth() + 1,
  };
}

export function useExpenseAnalytics(enabled = true) {
  const { selectedDate } = useCalendarDateStore();
  const calendarMonthKey = selectedDate.slice(0, 7);
  const initialMY = parseMonthYearFromDateKey(selectedDate);

  const [prevCalendarMonthKey, setPrevCalendarMonthKey] =
    useState(calendarMonthKey);
  const [dashboardMonth, setDashboardMonth] = useState(initialMY.month);
  const [dashboardYear, setDashboardYear] = useState(initialMY.year);
  const [statsType, setStatsType] = useState<ExpenseType>("EXPENSE");

  if (calendarMonthKey !== prevCalendarMonthKey) {
    const synced = parseMonthYearFromDateKey(selectedDate);
    setPrevCalendarMonthKey(calendarMonthKey);
    setDashboardMonth(synced.month);
    setDashboardYear(synced.year);
  }

  const goPrevMonth = () => {
    if (dashboardMonth <= 1) {
      setDashboardMonth(12);
      setDashboardYear(dashboardYear - 1);
    } else {
      setDashboardMonth(dashboardMonth - 1);
    }
  };

  const goNextMonth = () => {
    if (dashboardMonth >= 12) {
      setDashboardMonth(1);
      setDashboardYear(dashboardYear + 1);
    } else {
      setDashboardMonth(dashboardMonth + 1);
    }
  };

  const todayMY = parseMonthYearFromDateKey(getVnDateKey(new Date()));
  const isCurrentMonth =
    dashboardMonth === todayMY.month && dashboardYear === todayMY.year;

  const goCurrentMonth = () => {
    setDashboardMonth(todayMY.month);
    setDashboardYear(todayMY.year);
  };

  const dashboardQuery = useExpenseDashboardQuery(
    { month: dashboardMonth, year: dashboardYear },
    enabled
  );
  const categoryStatsQuery = useExpenseCategoryStatsQuery(
    {
      type: statsType,
      month: dashboardMonth,
      year: dashboardYear,
    },
    enabled
  );

  const handleRefreshAnalytics = () => {
    dashboardQuery.refetch();
    categoryStatsQuery.refetch();
  };

  return {
    dashboardMonth,
    dashboardYear,
    isCurrentMonth,
    goPrevMonth,
    goNextMonth,
    goCurrentMonth,
    expenseDashboard: dashboardQuery.data,
    isExpenseDashboardLoading:
      dashboardQuery.isLoading && dashboardQuery.fetchStatus !== "idle",
    isExpenseDashboardFetching: dashboardQuery.isFetching,
    categoryStats: categoryStatsQuery.data,
    isCategoryStatsLoading:
      categoryStatsQuery.isLoading &&
      categoryStatsQuery.fetchStatus !== "idle",
    isCategoryStatsFetching: categoryStatsQuery.isFetching,
    statsType,
    setStatsType,
    handleRefreshAnalytics,
  };
}

export type UseExpenseAnalyticsReturn = ReturnType<typeof useExpenseAnalytics>;
