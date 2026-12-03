"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Sparkles, Menu, ArrowRight, Sun, Moon, User, LogOut, ChevronDown, ChevronRight } from "lucide-react";
import { getCookie, deleteCookie } from "@/lib/cookies";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { toast } from "sonner";

import { useProfileQuery } from "@/hooks/queries/use-profile-query";
import { useQueryClient } from "@tanstack/react-query";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const { user, setUser } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  // TanStack Query: shared cache across entire application
  const { data: profileData } = useProfileQuery();

  useEffect(() => {
    setIsMounted(true);
    setHasToken(!!getCookie("token"));
  }, []);

  // Source of truth: dùng profileData từ query trực tiếp, không chờ store sync
  const displayUser = profileData || user;

  useEffect(() => {
    if (profileData && profileData.name) {
      setUser(profileData);
    }
  }, [profileData, setUser]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      document.documentElement.classList.add("dark");
    }
  }, []);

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
      setHasToken(false);
      toast.success("Logged out successfully.", {
        description: "Goodbye! See you soon.",
      });
      router.push("/");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Overview", href: "#overview" },
    { name: "Tasks", href: "#tasks" },
    { name: "Habits", href: "#habits" },
    { name: "Notes", href: "#notes" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || pathname !== "/"
          ? "py-4 bg-zinc-100/95 dark:bg-black/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80 shadow-md"
          : "py-6 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Life<span className="text-indigo-600">OS</span>
          </span>
        </Link>


        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-4" suppressHydrationWarning>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 transition-all cursor-pointer mr-2 flex items-center justify-center"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          
          {displayUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="group flex items-center gap-2.5 p-1.5 rounded-xl border border-transparent hover:border-zinc-200/50 dark:hover:border-zinc-800/80 hover:bg-white/80 dark:hover:bg-zinc-900/80 hover:shadow-sm transition-all duration-200 active:scale-98 cursor-pointer text-zinc-700 dark:text-zinc-300 font-medium text-sm select-none"
              >
                {displayUser.avatar ? (
                  <img
                    src={displayUser.avatar}
                    alt={displayUser.name || "User"}
                    className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 group-hover:scale-105 group-hover:ring-2 group-hover:ring-indigo-500/20 transition-all duration-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-600/10 group-hover:scale-105 group-hover:ring-2 group-hover:ring-indigo-500/20 transition-all duration-200">
                    {displayUser.name ? displayUser.name.charAt(0).toUpperCase() : "U"}
                  </div>
                )}
                <span className="max-w-[120px] truncate text-zinc-900 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 font-semibold transition-colors">
                  {displayUser.name || "User"}
                </span>
                <ChevronDown className={`h-4 w-4 text-zinc-500 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <>
                    {/* Click outside backdrop overlay */}
                    <div 
                      className="fixed inset-0 z-30" 
                      onClick={() => setIsDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 mt-3 w-64 rounded-2xl bg-white/95 dark:bg-zinc-950/95 border border-zinc-200/80 dark:border-zinc-800/80 shadow-2xl shadow-indigo-500/5 dark:shadow-black/70 p-2 z-45 backdrop-blur-xl select-none"
                    >
                      {/* Top Accent Gradient Line */}
                      <div className="absolute top-0 left-4 right-4 h-[2px] bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 rounded-full" />

                      {/* User Header with Avatar replacing "Signed in as" */}
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800/60 mb-1.5">
                        <div className="relative shrink-0">
                          {displayUser.avatar ? (
                            <img
                              src={displayUser.avatar}
                              alt={displayUser.name || "User"}
                              className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shadow-sm"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-600/20">
                              {displayUser.name ? displayUser.name.charAt(0).toUpperCase() : "U"}
                            </div>
                          )}
                          {/* Active Online Indicator Dot */}
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
                        </div>

                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                            {displayUser.name || "User"}
                          </span>
                          {displayUser.email && (
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {displayUser.email}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Navigation Options */}
                      <div className="flex flex-col gap-1">
                        <Link href="/profile" onClick={() => setIsDropdownOpen(false)} className="block">
                          <button
                            type="button"
                            className="group w-full text-left px-3 py-2.5 text-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-900/90 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                              <User className="h-4 w-4" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold">Account Profile</span>
                              <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Personal details & settings</span>
                            </div>
                            <ChevronRight className="h-3.5 w-3.5 ml-auto text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all" />
                          </button>
                        </Link>
                      </div>

                      {/* Sign Out Option */}
                      <div className="mt-1 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
                        <button
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            handleLogout();
                          }}
                          className="group w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                        >
                          <div className="p-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-colors">
                            <LogOut className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-semibold">Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : !isMounted ? (
            /* Trước khi authen (lúc reload / mount): loading skeleton cho nút Log In và Get Started */
            <div className="flex items-center gap-3 animate-pulse">
              <div className="w-[78px] h-9 rounded-lg border border-indigo-600/20 bg-indigo-50/10 dark:bg-indigo-950/20" />
              <div className="w-[124px] h-9 rounded-lg bg-indigo-600/30 dark:bg-indigo-600/20" />
            </div>
          ) : hasToken ? (
            /* Khi đã authen: loading skeleton cho User Header with Avatar */
            <div className="flex items-center gap-2.5 p-1.5 rounded-xl border border-transparent bg-zinc-100/60 dark:bg-zinc-900/60 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-zinc-300 dark:bg-zinc-700 shrink-0" />
              <div className="w-20 h-4 rounded-md bg-zinc-300 dark:bg-zinc-700" />
              <div className="w-3.5 h-3.5 rounded bg-zinc-300/60 dark:bg-zinc-700/60 shrink-0" />
            </div>
          ) : (
            /* Khi chưa authen sau khi đã mount: nút Log In và Get Started */
            <>
              <Link href="/login">
                <button
                  type="button"
                  className="border border-indigo-600/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 hover:scale-105 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-95 font-semibold px-4.5 py-1.5 rounded-lg transition-all duration-300 cursor-pointer text-sm"
                >
                  Log In
                </button>
              </Link>
              <Link href="/register">
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-600/10 px-5 rounded-lg group">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Navigation (Sheet) */}
        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 transition-all cursor-pointer mr-1 flex items-center justify-center"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="text-zinc-700 dark:text-zinc-300" />}>
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] bg-white dark:bg-zinc-950 border-zinc-200/50 dark:border-zinc-800/50 flex flex-col justify-between py-8">
              <div className="flex flex-col gap-8">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-indigo-600 text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <SheetTitle className="font-bold text-xl text-zinc-900 dark:text-white">
                    Life<span className="text-indigo-600">OS</span>
                  </SheetTitle>
                </div>
                
                <nav className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="text-lg font-medium text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 py-2 border-b border-zinc-100 dark:border-zinc-900 transition-colors"
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
              </div>

              {displayUser ? (
                <div className="flex flex-col gap-4 border-t border-zinc-100 dark:border-zinc-900 pt-6">
                  <div className="flex items-center gap-3 px-1">
                    {displayUser.avatar ? (
                      <img
                        src={displayUser.avatar}
                        alt={displayUser.name || "User"}
                        className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-800"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-md shadow-indigo-600/10">
                        {displayUser.name ? displayUser.name.charAt(0).toUpperCase() : "U"}
                      </div>
                    )}
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-zinc-900 dark:text-white text-sm">
                        {displayUser.name || "User"}
                      </span>
                      <span className="text-xs text-zinc-500">Signed In</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mt-2">
                    <Link href="/profile" className="w-full">
                      <button
                        type="button"
                        className="w-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-850 text-zinc-800 dark:text-zinc-200 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <User className="h-4 w-4 text-zinc-500" />
                        Profile
                      </button>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full border border-red-500/20 hover:bg-red-500/10 text-red-600 dark:text-red-400 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : !isMounted ? (
                /* Mobile trước khi authen (reload): loading skeleton cho nút Log In và Get Started */
                <div className="flex flex-col gap-3 pt-6 border-t border-zinc-100 dark:border-zinc-900 animate-pulse">
                  <div className="w-full h-10 rounded-lg bg-indigo-50/10 border border-indigo-500/20" />
                  <div className="w-full h-10 rounded-lg bg-indigo-600/30" />
                </div>
              ) : hasToken ? (
                /* Mobile khi đã authen: loading skeleton cho User Header */
                <div className="flex items-center gap-3 px-1 pt-6 border-t border-zinc-100 dark:border-zinc-900 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                  <div className="flex flex-col gap-1.5 flex-1">
                    <div className="w-28 h-4 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="w-20 h-3 rounded bg-zinc-200/70 dark:bg-zinc-800/70" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link href="/login" className="w-full">
                    <button
                      type="button"
                      className="w-full border border-indigo-600/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 active:scale-[0.98] transition-all duration-300 font-semibold py-2 rounded-lg text-sm cursor-pointer"
                    >
                      Log In
                    </button>
                  </Link>
                  <Link href="/register" className="w-full">
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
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
  );
}
