"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import CalendarModal from "@/components/navbar/calendar-modal";
import GlobalSearchModal from "@/components/navbar/global-search-modal";
import NavbarDesktopActions from "@/components/navbar/navbar-desktop-actions";
import NavbarDesktopNav from "@/components/navbar/navbar-desktop-nav";
import NavbarMobileControls from "@/components/navbar/navbar-mobile-controls";
import { useNavbar } from "@/hooks/navbar/use-navbar";

export default function Navbar() {
  const nav = useNavbar();

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          nav.isElevated
            ? "h-[74px] bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl border-b border-zinc-200/80 dark:border-zinc-800/80 shadow-xs shadow-zinc-900/[0.03] dark:shadow-black/30"
            : "h-20 bg-transparent border-b border-transparent"
        }`}
      >
        <div className="w-full h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-3 group shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
          >
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20 group-hover:scale-105 group-hover:bg-indigo-700 transition-all duration-200">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl sm:text-[22px] tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              Life
              <span className="text-indigo-600 dark:text-indigo-400">OS</span>
            </span>
          </Link>

          {nav.isRegularUser && (
            <NavbarDesktopNav
              initialActiveRect={nav.initialActiveRect}
              activeMenuHref={nav.activeMenuHref}
              activeMenuRect={nav.activeMenuRect}
              hoveredMenuRect={nav.hoveredMenuRect}
              hoveredHref={nav.hoveredHref}
              unreadChatCount={nav.unreadChatCount}
              pendingFriendRequestsCount={nav.pendingFriendRequestsCount}
              setMenuItemRef={nav.setMenuItemRef}
              onMouseEnter={nav.handleMenuMouseEnter}
              onMouseLeave={nav.handleMenuMouseLeave}
            />
          )}

          <NavbarDesktopActions
            isMounted={nav.isMounted}
            hasToken={nav.hasToken}
            theme={nav.theme}
            displayUser={nav.displayUser}
            isRegularUser={nav.isRegularUser}
            currentPlanTier={nav.currentPlanTier}
            isNotifOpen={nav.isNotifOpen}
            isProfileOpen={nav.isProfileOpen}
            isCalendarActive={nav.isCalendarActive}
            isCalendarModalOpen={nav.isCalendarModalOpen}
            calendarTooltip={nav.calendarTooltip}
            customCalendarBadge={nav.customCalendarBadge}
            onOpenSearch={() => nav.setIsSearchOpen(true)}
            onNotifToggle={nav.handleNotifToggle}
            onCalendarToggle={nav.handleCalendarToggle}
            onToggleTheme={nav.toggleTheme}
            onProfileToggle={nav.handleProfileToggle}
            onLogout={nav.handleLogout}
          />

          <NavbarMobileControls
            pathname={nav.pathname}
            isMounted={nav.isMounted}
            hasToken={nav.hasToken}
            theme={nav.theme}
            displayUser={nav.displayUser}
            isRegularUser={nav.isRegularUser}
            currentPlanTier={nav.currentPlanTier}
            unreadChatCount={nav.unreadChatCount}
            pendingFriendRequestsCount={nav.pendingFriendRequestsCount}
            isNotifOpen={nav.isNotifOpen}
            isMobileMenuOpen={nav.isMobileMenuOpen}
            isCalendarActive={nav.isCalendarActive}
            isCalendarModalOpen={nav.isCalendarModalOpen}
            calendarTooltip={nav.calendarTooltip}
            customCalendarBadge={nav.customCalendarBadge}
            onOpenSearch={() => nav.setIsSearchOpen(true)}
            onNotifToggle={nav.handleNotifToggle}
            onCalendarToggle={nav.handleCalendarToggle}
            onToggleTheme={nav.toggleTheme}
            onMobileMenuChange={nav.setIsMobileMenuOpen}
            onLogout={nav.handleLogout}
          />
        </div>
      </header>

      {nav.isRegularUser && (
        <>
          <GlobalSearchModal
            open={nav.isSearchOpen}
            onClose={() => nav.setIsSearchOpen(false)}
          />
          <CalendarModal />
        </>
      )}
    </>
  );
}
