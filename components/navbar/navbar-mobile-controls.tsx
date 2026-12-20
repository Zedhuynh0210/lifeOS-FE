"use client";

import Link from "next/link";
import { CalendarDays, Menu, Moon, Search, Sparkles, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tooltip } from "@/components/ui/tooltip";
import NotificationsDropdown from "@/components/navbar/notifications-dropdown";
import NavbarMobileFooter from "@/components/navbar/navbar-mobile-footer";
import {
  LANDING_NAV_LINKS,
  USER_MENU_ITEMS,
} from "@/components/navbar/navbar-config";
import type { UserProfile } from "@/types/auth";
import type { PlanTierCode } from "@/types/payment";

interface NavbarMobileControlsProps {
  pathname: string;
  isMounted: boolean;
  hasToken: boolean;
  theme: "light" | "dark";
  displayUser: UserProfile | null;
  isRegularUser: boolean;
  currentPlanTier: PlanTierCode | null;
  unreadChatCount: number;
  pendingFriendRequestsCount: number;
  isNotifOpen: boolean;
  isMobileMenuOpen: boolean;
  isCalendarActive: boolean;
  isCalendarModalOpen: boolean;
  calendarTooltip: string;
  customCalendarBadge: string | null;
  onOpenSearch: () => void;
  onNotifToggle: (open: boolean) => void;
  onCalendarToggle: () => void;
  onToggleTheme: () => void;
  onMobileMenuChange: (open: boolean) => void;
  onLogout: () => void;
}

export default function NavbarMobileControls({
  pathname,
  isMounted,
  hasToken,
  theme,
  displayUser,
  isRegularUser,
  currentPlanTier,
  unreadChatCount,
  pendingFriendRequestsCount,
  isNotifOpen,
  isMobileMenuOpen,
  isCalendarActive,
  isCalendarModalOpen,
  calendarTooltip,
  customCalendarBadge,
  onOpenSearch,
  onNotifToggle,
  onCalendarToggle,
  onToggleTheme,
  onMobileMenuChange,
  onLogout,
}: NavbarMobileControlsProps) {
  return (
    <div className="md:hidden flex items-center gap-2" suppressHydrationWarning>
      {isRegularUser && (
        <>
          <Tooltip content="Search">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open global search"
              className="h-9 w-9 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
          </Tooltip>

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
              className={`relative h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
                isCalendarActive
                  ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
              }`}
            >
              <CalendarDays className="h-[18px] w-[18px]" />
              {customCalendarBadge && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-zinc-950" />
              )}
            </button>
          </Tooltip>
        </>
      )}

      <Tooltip content={theme === "dark" ? "Light Mode" : "Dark Mode"}>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="h-9 w-9 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>
      </Tooltip>

      <Sheet open={isMobileMenuOpen} onOpenChange={onMobileMenuChange}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              className="h-9 w-9 rounded-xl text-zinc-700 dark:text-zinc-300"
            />
          }
        >
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[300px] bg-white dark:bg-zinc-950 border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between py-6 px-5"
        >
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <SheetTitle className="font-bold text-lg text-zinc-900 dark:text-white">
                Life<span className="text-indigo-600 dark:text-indigo-400">OS</span>
              </SheetTitle>
            </div>

            {isRegularUser && (
              <button
                type="button"
                onClick={() => {
                  onMobileMenuChange(false);
                  onOpenSearch();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs font-medium cursor-pointer"
              >
                <Search className="h-4 w-4 text-zinc-400" />
                <span>Search Task, Note, Habit, Expense...</span>
              </button>
            )}

            <nav className="flex flex-col gap-1">
              {isRegularUser
                ? USER_MENU_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    const badgeCount =
                      item.href === "/chat"
                        ? unreadChatCount
                        : item.href === "/friends"
                          ? pendingFriendRequestsCount
                          : 0;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => onMobileMenuChange(false)}
                        className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-indigo-600 dark:hover:text-indigo-400"
                        }`}
                      >
                        <span className="inline-flex items-center gap-3">
                          <Icon className="h-4.5 w-4.5" />
                          <span>{item.name}</span>
                        </span>
                        {badgeCount > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                              isActive
                                ? "bg-white/25 text-white"
                                : "bg-rose-500 text-white"
                            }`}
                          >
                            {badgeCount > 99 ? "99+" : badgeCount}
                          </span>
                        )}
                      </Link>
                    );
                  })
                : LANDING_NAV_LINKS.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => onMobileMenuChange(false)}
                      className="px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {link.name}
                    </Link>
                  ))}
            </nav>
          </div>

          <NavbarMobileFooter
            isMounted={isMounted}
            hasToken={hasToken}
            displayUser={displayUser}
            planTier={currentPlanTier}
            onCloseMenu={() => onMobileMenuChange(false)}
            onLogout={onLogout}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
