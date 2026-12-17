"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { USER_MENU_ITEMS } from "@/components/navbar/navbar-config";
import type { MenuPillRect } from "@/hooks/navbar/use-navbar";

interface NavbarDesktopNavProps {
  initialActiveRect: MenuPillRect | null;
  activeMenuHref: string | null;
  activeMenuRect: MenuPillRect | null;
  hoveredMenuRect: MenuPillRect | null;
  hoveredHref: string | null;
  unreadChatCount: number;
  pendingFriendRequestsCount: number;
  setMenuItemRef: (href: string, el: HTMLAnchorElement | null) => void;
  onMouseEnter: (href: string) => void;
  onMouseLeave: () => void;
}

export default function NavbarDesktopNav({
  initialActiveRect,
  activeMenuHref,
  activeMenuRect,
  hoveredMenuRect,
  hoveredHref,
  unreadChatCount,
  pendingFriendRequestsCount,
  setMenuItemRef,
  onMouseEnter,
  onMouseLeave,
}: NavbarDesktopNavProps) {
  return (
    <nav
      aria-label="Primary workspace navigation"
      onMouseLeave={onMouseLeave}
      className="relative hidden md:flex items-center gap-1.5 lg:gap-2 p-1.5 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 backdrop-blur-md"
    >
      {/* Gliding Hover Highlight Pill */}
      <AnimatePresence>
        {hoveredMenuRect && (
          <motion.span
            key="navbar-hover-pill"
            aria-hidden="true"
            initial={{
              opacity: 0,
              x: hoveredMenuRect.left,
              width: hoveredMenuRect.width,
            }}
            animate={{
              opacity: 1,
              x: hoveredMenuRect.left,
              width: hoveredMenuRect.width,
            }}
            exit={{ opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 480,
              damping: 34,
              mass: 0.65,
            }}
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
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 32,
              mass: 0.75,
            }}
            className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 z-[1] rounded-xl bg-indigo-600 shadow-sm shadow-indigo-600/25"
          />
        )}
      </AnimatePresence>

      {USER_MENU_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeMenuHref === item.href;
        const isHovered = hoveredHref === item.href;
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
            ref={(el) => setMenuItemRef(item.href, el)}
            onMouseEnter={() => onMouseEnter(item.href)}
            onFocus={() => onMouseEnter(item.href)}
            onBlur={onMouseLeave}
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
      })}
    </nav>
  );
}
