"use client";

import { Flame, Loader2 } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import CalendarDayHabitsTab from "@/components/calendar/calendar-day-habits-tab";
import type { UseHabitsPageReturn } from "@/hooks/habits/use-habits-page";

export type HabitsViewProps = UseHabitsPageReturn;

export default function HabitsView({
  isCheckingAuth,
  habits,
  habitsCompleted,
  habitsTotal,
  isLoading,
}: HabitsViewProps) {
  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-6xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading habits...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl border bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                      My Habits
                    </h1>
                    <ActiveDateBadge />
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Track your daily habits and check-in progress for the selected calendar date.
                  </p>
                </div>
              </div>

              <CalendarDayHabitsTab
                habits={habits}
                habitsCompleted={habitsCompleted}
                habitsTotal={habitsTotal}
                isLoading={isLoading}
                showPageLink={false}
              />
            </div>
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
