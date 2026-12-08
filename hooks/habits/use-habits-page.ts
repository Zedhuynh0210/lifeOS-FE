"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";

export function useHabitsPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { selectedDate } = useCalendarDateStore();
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/habits");
    }
  }, [isMounted, hasToken, router]);

  const habits = useMemo(() => dayQuery.data?.habits ?? [], [dayQuery.data]);
  const habitsCompleted =
    dayQuery.data?.summary.habitsCompleted ??
    habits.filter((h) => h.isCheckedIn).length;
  const habitsTotal = dayQuery.data?.summary.habitsTotal ?? habits.length;

  return {
    isCheckingAuth,
    selectedDate,
    habits,
    habitsCompleted,
    habitsTotal,
    isLoading: dayQuery.isLoading && dayQuery.fetchStatus !== "idle",
  };
}

export type UseHabitsPageReturn = ReturnType<typeof useHabitsPage>;
