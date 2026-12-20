"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Moon, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import NotificationsDropdown from "@/components/navbar/notifications-dropdown";
import UserProfileDropdown from "@/components/navbar/user-profile-dropdown";
import type { UserProfile } from "@/types/auth";
import type { PlanTierCode } from "@/types/payment";

interface NavbarDesktopActionsProps {
  isMounted: boolean;
  hasToken: boolean;
  theme: "light" | "dark";
  displayUser: UserProfile | null;
  isRegularUser: boolean;
  currentPlanTier: PlanTierCode | null;
  isNotifOpen: boolean;
  isProfileOpen: boolean;
  isCalendarActive: boolean;
  isCalendarModalOpen: boolean;
  calendarTooltip: string;
  customCalendarBadge: string | null;
  onOpenSearch: () => void;
  onNotifToggle: (open: boolean) => void;
  onCalendarToggle: () => void;
  onToggleTheme: () => void;
  onProfileToggle: (open: boolean) => void;
  onLogout: () => void;
}

export default function NavbarDesktopActions({
  isMounted,
  hasToken,
  theme,
  displayUser,
  isRegularUser,
  currentPlanTier,
  isNotifOpen,
  isProfileOpen,
  isCalendarActive,
  isCalendarModalOpen,
  calendarTooltip,
  customCalendarBadge,
  onOpenSearch,
  onNotifToggle,
  onCalendarToggle,
  onToggleTheme,
  onProfileToggle,
  onLogout,
}: NavbarDesktopActionsProps) {
  return (
    <div
      className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0"
      suppressHydrationWarning
    >
      {isRegularUser && (
        <>
          <Tooltip content="Quick Search" shortcut="Ctrl K">
            <button
              type="button"
              onClick={onOpenSearch}
              className="hidden xl:inline-flex items-center justify-between gap-4 h-10 min-w-[200px] 2xl:min-w-[240px] pl-3.5 pr-2.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-500 dark:text-zinc-400 text-[13px] font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
            >
              <span className="inline-flex items-center gap-2.5">
                <Search className="h-4 w-4 text-zinc-400" />
                <span>Search...</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                Ctrl K
              </kbd>
            </button>
          </Tooltip>

          <div className="xl:hidden">
            <Tooltip content="Quick Search" shortcut="Ctrl K">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Open global search"
                className="h-10 w-10 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
              >
                <Search className="h-[19px] w-[19px]" />
              </button>
            </Tooltip>
          </div>

          <NotificationsDropdown
            user={displayUser}
            open={isNotifOpen}
            onOpenChange={onNotifToggle}
          />

          <Tooltip content={calendarTooltip}>
            <button
              type="button"
              data-calendar-modal-trigger="true"
              onClick={onCalendarToggle}
              aria-label="Calendar"
              aria-expanded={isCalendarModalOpen}
              className={`relative h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
                isCalendarActive
                  ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
              }`}
            >
              <CalendarDays className="h-[19px] w-[19px]" />
              {customCalendarBadge && (
                <span className="absolute -top-0.5 -right-0.5 px-1 h-[16px] rounded-full text-[9px] font-bold leading-none text-white bg-indigo-600 flex items-center justify-center ring-2 ring-white dark:ring-zinc-950 shadow-xs">
                  {customCalendarBadge}
                </span>
              )}
            </button>
          </Tooltip>
        </>
      )}

      <Tooltip content={theme === "dark" ? "Light Mode" : "Dark Mode"}>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          className="h-10 w-10 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
        >
          {theme === "dark" ? (
            <Sun className="h-[19px] w-[19px]" />
          ) : (
            <Moon className="h-[19px] w-[19px]" />
          )}
        </button>
      </Tooltip>

      <div
        className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-1"
        aria-hidden="true"
      />

      {displayUser ? (
        <UserProfileDropdown
          user={displayUser}
          planTier={currentPlanTier}
          open={isProfileOpen}
          onOpenChange={onProfileToggle}
          onLogout={onLogout}
        />
      ) : !isMounted ? (
        <div className="flex items-center gap-3 animate-pulse">
          <div className="w-[84px] h-10 rounded-xl border border-indigo-600/20 bg-indigo-50/20 dark:bg-indigo-950/20" />
          <div className="w-[132px] h-10 rounded-xl bg-indigo-600/30 dark:bg-indigo-600/20" />
        </div>
      ) : hasToken ? (
        <div className="flex items-center gap-2.5 p-1.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 animate-pulse">
          <div className="w-9 h-9 rounded-full bg-zinc-300 dark:bg-zinc-700 shrink-0" />
          <div className="hidden xl:block w-24 h-3.5 rounded-md bg-zinc-300 dark:bg-zinc-700" />
          <div className="w-3.5 h-3.5 rounded bg-zinc-300/60 dark:bg-zinc-700/60 mr-1 shrink-0" />
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Link
            href="/pricing"
            className="px-3 py-2 rounded-xl text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/70 transition-colors"
          >
            Pricing
          </Link>
          <Link href="/login">
            <button
              type="button"
              className="h-10 px-5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 active:scale-[0.98] font-semibold transition-all duration-200 cursor-pointer text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
            >
              Log In
            </button>
          </Link>
          <Link href="/register">
            <Button className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm shadow-indigo-600/20 group cursor-pointer">
              <span>Get Started</span>
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
