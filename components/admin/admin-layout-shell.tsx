"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { getCookie, deleteCookie } from "@/lib/cookies";
import { isAdminRole } from "@/lib/auth-role";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useProfileQuery } from "@/hooks/queries/use-profile-query";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  comingSoon?: boolean;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users, comingSoon: true },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3, comingSoon: true },
  { label: "System Settings", href: "/admin/settings", icon: Settings, comingSoon: true },
];

export default function AdminLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  const [isMounted, setIsMounted] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const hasRedirectedRef = useRef(false);

  const {
    data: profile,
    isLoading: isProfileLoading,
    fetchStatus,
    isError,
  } = useProfileQuery();

  useEffect(() => {
    setIsMounted(true);
    const token = getCookie("token");
    setHasToken(!!token);

    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }

    if (!token && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      router.replace("/login?redirect=/admin");
    }
  }, [router]);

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

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error("Error calling logout API:", err);
    } finally {
      queryClient.clear();
      deleteCookie("token");
      setUser(null);
      toast.success("Logged out successfully.");
      router.push("/login");
    }
  };

  const isCheckingAuth =
    !isMounted ||
    (hasToken && (isProfileLoading || (fetchStatus === "fetching" && !profile)));

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center gap-3 text-zinc-600 dark:text-zinc-400">
        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
        <p className="text-sm font-semibold">Verifying admin access...</p>
      </div>
    );
  }

  if (!hasToken || !profile || !isAdminRole(profile.role)) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center gap-3 px-4 text-center">
        <div className="p-3 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-lg font-bold text-zinc-900 dark:text-white">
          Access Restricted
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
          Redirecting you to the appropriate workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex transition-colors duration-300">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-white dark:bg-zinc-900/95 border-r border-zinc-200 dark:border-zinc-800/80 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-extrabold text-base tracking-tight text-zinc-900 dark:text-white">
                  Life<span className="text-indigo-600">OS</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  Admin Panel
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="p-3 flex flex-col gap-1">
            <span className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Management
            </span>
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              if (item.comingSoon) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      toast.info(`${item.label} module is coming soon.`)
                    }
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5" />
                      {item.label}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                      Soon
                    </span>
                  </button>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
              Admin Dashboard
            </span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Temporary Layout
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              title="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <div className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/70 select-none">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name || "Admin"}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                  {profile.name ? profile.name.charAt(0).toUpperCase() : "A"}
                </div>
              )}
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-xs font-bold text-zinc-900 dark:text-white max-w-[120px] truncate">
                  {profile.name || "Admin"}
                </span>
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase">
                  {profile.role}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
