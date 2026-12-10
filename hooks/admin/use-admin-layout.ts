"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getCookie } from "@/lib/cookies";
import { clearAuthTokens, getRefreshToken } from "@/lib/auth-tokens";
import { disconnectNotificationSocket } from "@/lib/socket";
import { deadlinesStore } from "@/store/deadlines-store";
import { isAdminRole } from "@/lib/auth-role";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import { useIsMounted } from "@/hooks/use-is-mounted";

export function useAdminLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [themeOverride, setThemeOverride] = useState<"light" | "dark" | null>(null);
  const hasRedirectedRef = useRef(false);

  const theme: "light" | "dark" =
    themeOverride ??
    (isMounted && localStorage.getItem("theme") === "light" ? "light" : "dark");

  const {
    data: profile,
    isLoading: isProfileLoading,
    fetchStatus,
    isError,
  } = useProfileQuery();

  useEffect(() => {
    if (isMounted && !hasToken && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      router.replace("/login?redirect=/admin");
    }
  }, [isMounted, hasToken, router]);

  useEffect(() => {
    if (!isMounted || !hasToken) return;
    if (isProfileLoading || fetchStatus === "fetching") return;

    if (isError || !profile) {
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        router.replace("/login?redirect=/admin");
      }
      return;
    }

    setUser(profile);

    if (!isAdminRole(profile.role)) {
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        toast.error("Access denied", {
          description: "You do not have permission to access the Admin area.",
        });
        router.replace("/");
      }
    }
  }, [isMounted, hasToken, isProfileLoading, fetchStatus, isError, profile, router, setUser]);

  const isCheckingAuth =
    !isMounted ||
    (hasToken && (isProfileLoading || (fetchStatus === "fetching" && !profile)));

  const isAuthorized = Boolean(hasToken && profile && isAdminRole(profile.role));

  const openSidebar = () => setIsSidebarOpen(true);
  const closeSidebar = () => setIsSidebarOpen(false);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setThemeOverride(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  const handleComingSoonClick = (label: string) => {
    toast.info(`${label} module is coming soon.`);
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
      setUser(null);
      toast.success("Logged out successfully.");
      router.push("/login");
    }
  };

  return {
    pathname,
    profile,
    isCheckingAuth,
    isAuthorized,
    isSidebarOpen,
    openSidebar,
    closeSidebar,
    theme,
    toggleTheme,
    handleComingSoonClick,
    handleLogout,
  };
}

export type UseAdminLayoutReturn = ReturnType<typeof useAdminLayout>;
