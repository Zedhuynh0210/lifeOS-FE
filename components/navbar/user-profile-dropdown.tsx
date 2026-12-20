"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Settings,
  Crown,
  Trash2,
  LogOut,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import PlanTierBadge from "@/components/billing/plan-tier-badge";
import { UserProfile } from "@/types/auth";
import type { PlanTierCode } from "@/types/payment";

interface UserProfileDropdownProps {
  user: UserProfile;
  planTier?: PlanTierCode | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogout: () => void;
}

export default function UserProfileDropdown({
  user,
  planTier,
  open,
  onOpenChange,
  onLogout,
}: UserProfileDropdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      if (!container.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`group flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl border transition-all duration-200 active:scale-[0.98] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
          open
            ? "border-zinc-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 shadow-xs"
            : "border-transparent hover:border-zinc-200/80 dark:hover:border-zinc-800 hover:bg-white/80 dark:hover:bg-zinc-900/80"
        }`}
      >
        <div className="relative shrink-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name || "User"}
              className="w-9 h-9 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 group-hover:ring-2 group-hover:ring-indigo-500/25 transition-all duration-200"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-indigo-600/20 group-hover:ring-2 group-hover:ring-indigo-500/25 transition-all duration-200">
              {user.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-950" />
        </div>

        <div className="hidden xl:flex items-center gap-1.5 min-w-0">
          <span className="max-w-[110px] truncate text-sm font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {user.name || "User"}
          </span>
          <PlanTierBadge tier={planTier} />
        </div>

        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 ${
            open ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white/95 dark:bg-zinc-950/95 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl shadow-zinc-900/10 dark:shadow-black/70 p-2 z-50 backdrop-blur-xl select-none"
          >
              {/* Top Accent Line */}
              <div className="absolute top-0 left-4 right-4 h-[2px] bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 rounded-full" />

              {/* User Header */}
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50/90 dark:bg-zinc-900/70 border border-zinc-100 dark:border-zinc-800/70 mb-1.5">
                <div className="relative shrink-0">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "User"}
                      className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shadow-xs"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-600/20">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {user.name || "User"}
                    </span>
                    <PlanTierBadge tier={planTier} />
                  </div>
                  {user.email && (
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {user.email}
                    </span>
                  )}
                </div>
              </div>

              {/* Menu Links */}
              <div className="flex flex-col gap-0.5">
                <Link
                  href="/profile"
                  onClick={() => onOpenChange(false)}
                  role="menuitem"
                  className="group w-full text-left px-2.5 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-900/90 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                >
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">Profile</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                      Personal details & security
                    </span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 ml-auto text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all" />
                </Link>

                <Link
                  href="/profile?settings=1"
                  onClick={() => onOpenChange(false)}
                  role="menuitem"
                  className="group w-full text-left px-2.5 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-900/90 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                >
                  <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-colors">
                    <Settings className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">Settings</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                      Theme & preferences
                    </span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 ml-auto text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all" />
                </Link>

                <Link
                  href="/billing"
                  onClick={() => onOpenChange(false)}
                  role="menuitem"
                  className="group w-full text-left px-2.5 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-900/90 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                >
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Crown className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">Billing & Plans</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                      Subscription, upgrades & limits
                    </span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 ml-auto text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all" />
                </Link>

                <Link
                  href="/trash"
                  onClick={() => onOpenChange(false)}
                  role="menuitem"
                  className="group w-full text-left px-2.5 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-900/90 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                >
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">Trash</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                      Deleted tasks, notes, habits & expenses
                    </span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 ml-auto text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all" />
                </Link>
              </div>

              {/* Logout */}
              <div className="mt-1.5 pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenChange(false);
                    onLogout();
                  }}
                  className="group w-full text-left px-2.5 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-950/35 rounded-xl transition-all flex items-center gap-3 cursor-pointer"
                >
                  <div className="p-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-colors">
                    <LogOut className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold">Logout</span>
                </button>
              </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
