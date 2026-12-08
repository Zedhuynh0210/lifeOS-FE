"use client";

import Link from "next/link";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Tooltip } from "@/components/ui/tooltip";
import CalendarModal from "@/components/navbar/calendar-modal";
import GlobalSearchModal from "@/components/navbar/global-search-modal";
import NotificationsDropdown from "@/components/navbar/notifications-dropdown";
import UserProfileDropdown from "@/components/navbar/user-profile-dropdown";
import {
  Sparkles,
  Menu,
  ArrowRight,
  Sun,
  Moon,
  User,
  Settings,
  Trash2,
  LogOut,
  Search,
  CalendarDays,
  LayoutDashboard,
  ListTodo,
  FileText,
  Flame,
  Wallet,
} from "lucide-react";
import { getCookie, deleteCookie } from "@/lib/cookies";
import { disconnectNotificationSocket } from "@/lib/socket";
import { deadlinesStore } from "@/store/deadlines-store";
import { isAdminRole } from "@/lib/auth-role";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { toast } from "sonner";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import { useQueryClient } from "@tanstack/react-query";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { calendarDateStore } from "@/store/calendar-date-store";

interface MenuPillRect {
  left: number;
  width: number;
}

// Persists previous active menu coordinates across client route transitions
// so the active indicator smoothly glides from the old menu to the newly selected menu.
let lastActiveMenuRect: MenuPillRect | null = null;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const LANDING_NAV_LINKS = [
  { name: "Overview", href: "#overview" },
  { name: "Tasks", href: "#tasks" },
  { name: "Habits", href: "#habits" },
  { name: "Notes", href: "#notes" },
];

const USER_MENU_ITEMS = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Task", href: "/tasks", icon: ListTodo },
  { name: "Note", href: "/notes", icon: FileText },
  { name: "Habit", href: "/habits", icon: Flame },
  { name: "Expense", href: "/expenses", icon: Wallet },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const { selectedDate, todayKey, isModalOpen: isCalendarModalOpen } =
    useCalendarDateStore();

  const isMounted = useIsMounted();
  const customCalendarBadge =
    isMounted && selectedDate !== todayKey
      ? `${selectedDate.slice(8, 10)}/${selectedDate.slice(5, 7)}`
      : null;
  const isCalendarActive = isCalendarModalOpen;
  const calendarTooltip = customCalendarBadge
    ? `Calendar (${customCalendarBadge})`
    : "Calendar (Hôm nay)";
  const [isScrolled, setIsScrolled] = useState(false);
  const [themeOverride, setThemeOverride] = useState<"light" | "dark" | null>(null);
  const [loggedOutLocally, setLoggedOutLocally] = useState(false);

  const theme: "light" | "dark" =
    themeOverride ??
    (isMounted && localStorage.getItem("theme") === "light" ? "light" : "dark");
  const hasToken = isMounted && !loggedOutLocally && !!getCookie("token");

  // Interactive popovers & modals (scoped to current pathname so route change auto-closes them)
  const [profileOpenPath, setProfileOpenPath] = useState<string | null>(null);
  const [notifOpenPath, setNotifOpenPath] = useState<string | null>(null);
  const [mobileMenuOpenPath, setMobileMenuOpenPath] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const isProfileOpen = profileOpenPath === pathname;
  const isNotifOpen = notifOpenPath === pathname;
  const isMobileMenuOpen = mobileMenuOpenPath === pathname;

  const setIsProfileOpen = (open: boolean) => setProfileOpenPath(open ? pathname : null);
  const setIsNotifOpen = (open: boolean) => setNotifOpenPath(open ? pathname : null);
  const setIsMobileMenuOpen = (open: boolean) => setMobileMenuOpenPath(open ? pathname : null);

  // Sliding pill states for Desktop USER menu
  const menuItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [initialActiveRect] = useState<MenuPillRect | null>(() => lastActiveMenuRect);
  const [activeMenuRect, setActiveMenuRect] = useState<MenuPillRect | null>(null);
  const [hoveredMenuRect, setHoveredMenuRect] = useState<MenuPillRect | null>(null);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  // TanStack Query: shared cache across entire application
  const { data: profileData } = useProfileQuery();

  // Source of truth: prefer fresh profileData from query
  const displayUser = profileData || user;
  const isRegularUser = isMounted && !!displayUser && !isAdminRole(displayUser.role);

  useEffect(() => {
    if (profileData && profileData.name) {
      setUser(profileData);
    }
  }, [profileData, setUser]);

  // Keep document root class in sync with current theme
  useEffect(() => {
    if (!isMounted) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [isMounted, theme]);

  // Scroll listener
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Global keyboard shortcut (Ctrl+K / Cmd+K) for Global Search
  useEffect(() => {
    if (!isRegularUser) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setProfileOpenPath(null);
        setNotifOpenPath(null);
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRegularUser]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setThemeOverride(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error("Error calling logout API:", err);
    } finally {
      queryClient.clear();
      deleteCookie("token");
      disconnectNotificationSocket();
      deadlinesStore.clear();
      calendarDateStore.closeModal();
      lastActiveMenuRect = null;
      setUser(null);
      setLoggedOutLocally(true);
      toast.success("Logged out successfully.", {
        description: "Goodbye! See you soon.",
      });
      router.push("/");
    }
  };

  const activeMenuHref =
    USER_MENU_ITEMS.find((item) => pathname.startsWith(item.href))?.href ?? null;

  useIsomorphicLayoutEffect(() => {
    if (!isRegularUser) return;

    const updateActiveRect = () => {
      if (!activeMenuHref) {
        setActiveMenuRect(null);
        lastActiveMenuRect = null;
        return;
      }

      const el = menuItemRefs.current[activeMenuHref];
      if (el) {
        const nextRect = { left: el.offsetLeft, width: el.offsetWidth };
        setActiveMenuRect(nextRect);
        lastActiveMenuRect = nextRect;
      }
    };

    updateActiveRect();
    window.addEventListener("resize", updateActiveRect);
    return () => window.removeEventListener("resize", updateActiveRect);
  }, [isRegularUser, activeMenuHref]);

  const handleMenuMouseEnter = (href: string) => {
    setHoveredHref(href);
    const el = menuItemRefs.current[href];
    if (el) {
      setHoveredMenuRect({ left: el.offsetLeft, width: el.offsetWidth });
    }
  };

  const handleMenuMouseLeave = () => {
    setHoveredHref(null);
    setHoveredMenuRect(null);
  };

  const handleNotifToggle = (next: boolean) => {
    if (next) {
      setIsProfileOpen(false);
      calendarDateStore.closeModal();
    }
    setIsNotifOpen(next);
  };

  const handleProfileToggle = (next: boolean) => {
    if (next) {
      setIsNotifOpen(false);
      calendarDateStore.closeModal();
    }
    setIsProfileOpen(next);
  };

  const handleCalendarToggle = () => {
    if (!isCalendarModalOpen) {
      setIsNotifOpen(false);
      setIsProfileOpen(false);
    }
    calendarDateStore.toggleModal();
  };

  const isElevated = isScrolled || pathname !== "/";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isElevated
            ? "h-[74px] bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl border-b border-zinc-200/80 dark:border-zinc-800/80 shadow-xs shadow-zinc-900/[0.03] dark:shadow-black/30"
            : "h-20 bg-transparent border-b border-transparent"
        }`}
      >
        <div className="w-full h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
          >
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20 group-hover:scale-105 group-hover:bg-indigo-700 transition-all duration-200">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl sm:text-[22px] tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              Life<span className="text-indigo-600 dark:text-indigo-400">OS</span>
            </span>
          </Link>

          {/* Center: Minimalist SaaS Navigation Pill (USER only) */}
          {isRegularUser && (
            <nav
              aria-label="Primary workspace navigation"
              onMouseLeave={handleMenuMouseLeave}
              className="relative hidden md:flex items-center gap-1.5 lg:gap-2 p-1.5 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 backdrop-blur-md"
            >
              {/* Gliding Hover Highlight Pill */}
              <AnimatePresence>
                {hoveredMenuRect && (
                  <motion.span
                    key="navbar-hover-pill"
                    aria-hidden="true"
                    initial={{ opacity: 0, x: hoveredMenuRect.left, width: hoveredMenuRect.width }}
                    animate={{ opacity: 1, x: hoveredMenuRect.left, width: hoveredMenuRect.width }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 480, damping: 34, mass: 0.65 }}
                    className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 z-0 rounded-xl bg-white dark:bg-zinc-800/90 shadow-xs ring-1 ring-zinc-200/70 dark:ring-zinc-700/60"
                  />
                )}
              </AnimatePresence>

              {/* Gliding Active Selection Pill */}
              <AnimatePresence>
                {activeMenuRect && (
                  <motion.span
                    key="navbar-active-pill"
                    aria-hidden="true"
                    initial={
                      initialActiveRect
                        ? {
                            x: initialActiveRect.left,
                            width: initialActiveRect.width,
                            opacity: 1,
                          }
                        : {
                            x: activeMenuRect.left,
                            width: activeMenuRect.width,
                            opacity: 0,
                            scale: 0.94,
                          }
                    }
                    animate={{
                      x: activeMenuRect.left,
                      width: activeMenuRect.width,
                      opacity: 1,
                      scale: 1,
                    }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.75 }}
                    className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 z-[1] rounded-xl bg-indigo-600 shadow-sm shadow-indigo-600/25"
                  />
                )}
              </AnimatePresence>

              {USER_MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenuHref === item.href;
                const isHovered = hoveredHref === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    ref={(el) => {
                      menuItemRefs.current[item.href] = el;
                    }}
                    onMouseEnter={() => handleMenuMouseEnter(item.href)}
                    onFocus={() => handleMenuMouseEnter(item.href)}
                    onBlur={handleMenuMouseLeave}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative z-10 inline-flex items-center gap-2 lg:gap-2.5 px-3.5 lg:px-4.5 py-2 rounded-xl text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                      isActive
                        ? "text-white"
                        : isHovered
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    <Icon
                      className={`h-[17px] w-[17px] shrink-0 transition-transform duration-200 ${
                        isActive || isHovered ? "scale-110" : "scale-100"
                      }`}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right: Desktop & Tablet Utilities + User/Auth */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0" suppressHydrationWarning>
            {/* Global Search Trigger (USER only) */}
            {isRegularUser && (
              <>
                {/* Expanded Search Pill on xl+ */}
                <Tooltip content="Quick Search" shortcut="Ctrl K">
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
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

                {/* Compact Search Icon on md..lg */}
                <div className="xl:hidden">
                  <Tooltip content="Quick Search" shortcut="Ctrl K">
                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(true)}
                      aria-label="Open global search"
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                    >
                      <Search className="h-[19px] w-[19px]" />
                    </button>
                  </Tooltip>
                </div>

                {/* Notifications Dropdown */}
                <NotificationsDropdown
                  user={displayUser}
                  open={isNotifOpen}
                  onOpenChange={handleNotifToggle}
                />

                {/* Global Calendar Modal Trigger */}
                <Tooltip content={calendarTooltip}>
                  <button
                    type="button"
                    data-calendar-modal-trigger="true"
                    onClick={handleCalendarToggle}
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

            {/* Theme Toggle */}
            <Tooltip content={theme === "dark" ? "Light Mode" : "Dark Mode"}>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                className="h-10 w-10 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
              >
                {theme === "dark" ? (
                  <Sun className="h-[19px] w-[19px]" />
                ) : (
                  <Moon className="h-[19px] w-[19px]" />
                )}
              </button>
            </Tooltip>

            {/* Hairline Divider */}
            <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" aria-hidden="true" />

            {/* User Profile / Loading / Auth CTAs */}
            {displayUser ? (
              <UserProfileDropdown
                user={displayUser}
                open={isProfileOpen}
                onOpenChange={handleProfileToggle}
                onLogout={handleLogout}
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

          {/* Mobile Controls (< md) */}
          <div className="md:hidden flex items-center gap-2" suppressHydrationWarning>
            {isRegularUser && (
              <>
                <Tooltip content="Search">
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
                    aria-label="Open global search"
                    className="h-9 w-9 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
                  >
                    <Search className="h-[18px] w-[18px]" />
                  </button>
                </Tooltip>

                <NotificationsDropdown
                  user={displayUser}
                  open={isNotifOpen}
                  onOpenChange={handleNotifToggle}
                />

                <Tooltip content={calendarTooltip}>
                  <button
                    type="button"
                    data-calendar-modal-trigger="true"
                    onClick={handleCalendarToggle}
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
                onClick={toggleTheme}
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

            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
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

                  {/* Quick Search Button inside Mobile Drawer */}
                  {isRegularUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsSearchOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs font-medium cursor-pointer"
                    >
                      <Search className="h-4 w-4 text-zinc-400" />
                      <span>Search Task, Note, Habit, Expense...</span>
                    </button>
                  )}

                  <nav className="flex flex-col gap-1">
                    {isRegularUser ? (
                      USER_MENU_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname.startsWith(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                              isActive
                                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-indigo-600 dark:hover:text-indigo-400"
                            }`}
                          >
                            <Icon className="h-4.5 w-4.5" />
                            <span>{item.name}</span>
                          </Link>
                        );
                      })
                    ) : (
                      LANDING_NAV_LINKS.map((link) => (
                        <Link
                          key={link.name}
                          href={link.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        >
                          {link.name}
                        </Link>
                      ))
                    )}
                  </nav>
                </div>

                {/* Mobile Drawer Footer */}
                {displayUser ? (
                  <div className="flex flex-col gap-3 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-5">
                    <div className="flex items-center gap-3 px-1">
                      <div className="relative shrink-0">
                        {displayUser.avatar ? (
                          <img
                            src={displayUser.avatar}
                            alt={displayUser.name || "User"}
                            className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-800"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm">
                            {displayUser.name ? displayUser.name.charAt(0).toUpperCase() : "U"}
                          </div>
                        )}
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-950" />
                      </div>
                      <div className="flex flex-col text-left min-w-0">
                        <span className="font-bold text-zinc-900 dark:text-white text-sm truncate">
                          {displayUser.name || "User"}
                        </span>
                        {displayUser.email && (
                          <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                            {displayUser.email}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Link
                        href="/profile"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full"
                      >
                        <button
                          type="button"
                          className="w-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <User className="h-3.5 w-3.5 text-indigo-500" />
                          Profile
                        </button>
                      </Link>
                      <Link
                        href="/profile?settings=1"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full"
                      >
                        <button
                          type="button"
                          className="w-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Settings className="h-3.5 w-3.5 text-violet-500" />
                          Settings
                        </button>
                      </Link>
                      <Link
                        href="/trash"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full"
                      >
                        <button
                          type="button"
                          className="w-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-amber-500" />
                          Trash
                        </button>
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full border border-red-500/20 hover:bg-red-500/10 text-red-600 dark:text-red-400 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </div>
                ) : !isMounted ? (
                  <div className="flex flex-col gap-2.5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 animate-pulse">
                    <div className="w-full h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900" />
                    <div className="w-full h-10 rounded-xl bg-indigo-600/25" />
                  </div>
                ) : hasToken ? (
                  <div className="flex items-center gap-3 px-1 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div className="w-28 h-4 rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="w-20 h-3 rounded bg-zinc-200/70 dark:bg-zinc-800/70" />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80">
                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                      <button
                        type="button"
                        className="w-full border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 active:scale-[0.98] transition-all font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
                      >
                        Log In
                      </button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                      <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 h-auto font-semibold">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Global Search Command Palette & Calendar Modal */}
      {isRegularUser && (
        <>
          <GlobalSearchModal
            open={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
          />
          <CalendarModal />
        </>
      )}
    </>
  );
}
