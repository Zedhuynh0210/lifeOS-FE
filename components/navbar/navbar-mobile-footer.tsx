"use client";

import Link from "next/link";
import { Crown, LogOut, Settings, Trash2, User } from "lucide-react";
import PlanTierBadge from "@/components/billing/plan-tier-badge";
import { Button } from "@/components/ui/button";
import type { UserProfile } from "@/types/auth";
import type { PlanTierCode } from "@/types/payment";

interface NavbarMobileFooterProps {
  isMounted: boolean;
  hasToken: boolean;
  displayUser: UserProfile | null;
  planTier?: PlanTierCode | null;
  onCloseMenu: () => void;
  onLogout: () => void;
}

export default function NavbarMobileFooter({
  isMounted,
  hasToken,
  displayUser,
  planTier,
  onCloseMenu,
  onLogout,
}: NavbarMobileFooterProps) {
  if (displayUser) {
    return (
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
                {displayUser.name
                  ? displayUser.name.charAt(0).toUpperCase()
                  : "U"}
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-950" />
          </div>
          <div className="flex flex-col text-left min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-zinc-900 dark:text-white text-sm truncate">
                {displayUser.name || "User"}
              </span>
              <PlanTierBadge tier={planTier} />
            </div>
            {displayUser.email && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {displayUser.email}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link href="/profile" onClick={onCloseMenu} className="w-full">
            <button
              type="button"
              className="w-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-indigo-500" />
              Profile
            </button>
          </Link>
          <Link href="/billing" onClick={onCloseMenu} className="w-full">
            <button
              type="button"
              className="w-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 text-emerald-500" />
              Billing
            </button>
          </Link>
          <Link
            href="/profile?settings=1"
            onClick={onCloseMenu}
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
          <Link href="/trash" onClick={onCloseMenu} className="w-full">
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
            onCloseMenu();
            onLogout();
          }}
          className="w-full border border-red-500/20 hover:bg-red-500/10 text-red-600 dark:text-red-400 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    );
  }

  if (!isMounted) {
    return (
      <div className="flex flex-col gap-2.5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 animate-pulse">
        <div className="w-full h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900" />
        <div className="w-full h-10 rounded-xl bg-indigo-600/25" />
      </div>
    );
  }

  if (hasToken) {
    return (
      <div className="flex items-center gap-3 px-1 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 animate-pulse">
        <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
        <div className="flex flex-col gap-1.5 flex-1">
          <div className="w-28 h-4 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="w-20 h-3 rounded bg-zinc-200/70 dark:bg-zinc-800/70" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <Link href="/pricing" onClick={onCloseMenu} className="w-full">
        <button
          type="button"
          className="w-full bg-zinc-100/80 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
        >
          Pricing & Plans
        </button>
      </Link>
      <Link href="/login" onClick={onCloseMenu} className="w-full">
        <button
          type="button"
          className="w-full border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400 active:scale-[0.98] transition-all font-semibold py-2.5 rounded-xl text-sm cursor-pointer"
        >
          Log In
        </button>
      </Link>
      <Link href="/register" onClick={onCloseMenu} className="w-full">
        <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 h-auto font-semibold">
          Get Started
        </Button>
      </Link>
    </div>
  );
}
