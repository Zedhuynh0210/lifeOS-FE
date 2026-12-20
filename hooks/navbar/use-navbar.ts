"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getCookie } from "@/lib/cookies";
import { clearAuthTokens, getRefreshToken } from "@/lib/auth-tokens";
import { disconnectNotificationSocket } from "@/lib/socket";
import { isAdminRole } from "@/lib/auth-role";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useMySubscriptionQuery } from "@/hooks/queries/use-payment-query";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { USER_MENU_HREFS } from "@/components/navbar/navbar-config";
import { useNavbarSocialBadges } from "@/hooks/navbar/use-navbar-social-badges";
import { normalizePlanTierCode } from "@/services/payment";
import { callStore } from "@/store/call-store";
import { deadlinesStore } from "@/store/deadlines-store";
import { subscriptionAlertStore } from "@/store/subscription-alert-store";
import { upgradeModalStore } from "@/store/upgrade-modal-store";
import { calendarDateStore } from "@/store/calendar-date-store";
import { socialRealtimeStore } from "@/store/social-realtime-store";

export interface MenuPillRect {
  left: number;
  width: number;
}

let lastActiveMenuRect: MenuPillRect | null = null;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const {
    selectedDate,
    todayKey,
    isModalOpen: isCalendarModalOpen,
  } = useCalendarDateStore();

  const isMounted = useIsMounted();
  const customCalendarBadge =
    isMounted && selectedDate !== todayKey
      ? `${selectedDate.slice(8, 10)}/${selectedDate.slice(5, 7)}`
      : null;
  const isCalendarActive = isCalendarModalOpen;
  const calendarTooltip = customCalendarBadge
    ? `Calendar (${customCalendarBadge})`
    : "Calendar (Today)";

  const [isScrolled, setIsScrolled] = useState(false);
  const [themeOverride, setThemeOverride] = useState<"light" | "dark" | null>(
    null
  );
  const [loggedOutLocally, setLoggedOutLocally] = useState(false);

  const theme: "light" | "dark" =
    themeOverride ??
    (isMounted && localStorage.getItem("theme") === "light" ? "light" : "dark");
  const hasToken = isMounted && !loggedOutLocally && !!getCookie("token");

  const [profileOpenPath, setProfileOpenPath] = useState<string | null>(null);
  const [notifOpenPath, setNotifOpenPath] = useState<string | null>(null);
  const [mobileMenuOpenPath, setMobileMenuOpenPath] = useState<string | null>(
    null
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const isProfileOpen = profileOpenPath === pathname;
  const isNotifOpen = notifOpenPath === pathname;
  const isMobileMenuOpen = mobileMenuOpenPath === pathname;

  const setIsProfileOpen = (open: boolean) =>
    setProfileOpenPath(open ? pathname : null);
  const setIsNotifOpen = (open: boolean) =>
    setNotifOpenPath(open ? pathname : null);
  const setIsMobileMenuOpen = (open: boolean) =>
    setMobileMenuOpenPath(open ? pathname : null);

  const menuItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [initialActiveRect] = useState<MenuPillRect | null>(
    () => lastActiveMenuRect
  );
  const [activeMenuRect, setActiveMenuRect] = useState<MenuPillRect | null>(
    null
  );
  const [hoveredMenuRect, setHoveredMenuRect] = useState<MenuPillRect | null>(
    null
  );
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  const { data: profileData } = useProfileQuery();
  const displayUser = profileData || user;
  const isRegularUser =
    isMounted && !!displayUser && !isAdminRole(displayUser.role);
  const { data: subscriptionData } = useMySubscriptionQuery(isRegularUser);
  const currentPlanTier = isRegularUser
    ? (subscriptionData?.tier ??
      normalizePlanTierCode(
        displayUser?.subscription?.tier ??
          displayUser?.subscription?.plan ??
          displayUser?.planTier ??
          displayUser?.tier ??
          displayUser?.plan ??
          displayUser?.currentPlan ??
          "FREE"
      ))
    : null;
  const { unreadChatCount, pendingFriendRequestsCount } =
    useNavbarSocialBadges(isRegularUser);

  useEffect(() => {
    if (profileData && profileData.name) {
      setUser(profileData);
    }
  }, [profileData, setUser]);

  useEffect(() => {
    if (!isMounted) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [isMounted, theme]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
      await authService.logout(getRefreshToken());
    } catch (err) {
      console.error("Error calling logout API:", err);
    } finally {
      queryClient.clear();
      clearAuthTokens();
      disconnectNotificationSocket();
      deadlinesStore.clear();
      socialRealtimeStore.clear();
      callStore.clearAll();
      upgradeModalStore.close();
      subscriptionAlertStore.clear();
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
    USER_MENU_HREFS.find((href) => pathname.startsWith(href)) ?? null;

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
  }, [isRegularUser, activeMenuHref, unreadChatCount, pendingFriendRequestsCount]);

  const setMenuItemRef = (href: string, el: HTMLAnchorElement | null) => {
    menuItemRefs.current[href] = el;
  };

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

  return {
    pathname,
    isMounted,
    theme,
    hasToken,
    displayUser,
    isRegularUser,
    currentPlanTier,
    unreadChatCount,
    pendingFriendRequestsCount,
    isElevated: isScrolled || pathname !== "/",
    customCalendarBadge,
    isCalendarActive,
    isCalendarModalOpen,
    calendarTooltip,
    isProfileOpen,
    isNotifOpen,
    isMobileMenuOpen,
    isSearchOpen,
    setIsSearchOpen,
    setIsMobileMenuOpen,
    initialActiveRect,
    activeMenuHref,
    activeMenuRect,
    hoveredMenuRect,
    hoveredHref,
    setMenuItemRef,
    handleMenuMouseEnter,
    handleMenuMouseLeave,
    handleNotifToggle,
    handleProfileToggle,
    handleCalendarToggle,
    toggleTheme,
    handleLogout,
  };
}

export type UseNavbarReturn = ReturnType<typeof useNavbar>;
