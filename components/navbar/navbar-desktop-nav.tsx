"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { DESKTOP_NAV_ENTRIES } from "@/components/navbar/navbar-config";
import type { MenuPillRect } from "@/hooks/navbar/use-navbar";

interface NavbarDesktopNavProps {
  pathname: string;
  initialActiveRect: MenuPillRect | null;
  activeMenuHref: string | null;
  activeMenuRect: MenuPillRect | null;
  hoveredMenuRect: MenuPillRect | null;
  hoveredHref: string | null;
  unreadChatCount: number;
  pendingFriendRequestsCount: number;
  setMenuItemRef: (id: string, el: HTMLElement | null) => void;
  onMouseEnter: (id: string) => void;
  onMouseLeave: () => void;
}

export default function NavbarDesktopNav({
  pathname,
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
  const navRef = useRef<HTMLElement | null>(null);
  const [openGroup, setOpenGroup] = useState<{
    id: string;
    path: string;
  } | null>(null);

  const openGroupId = openGroup?.path === pathname ? openGroup.id : null;

  useEffect(() => {
    if (!openGroupId) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenGroup(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openGroupId]);

  const socialTotalBadge = unreadChatCount + pendingFriendRequestsCount;

  const getItemBadge = (href: string) => {
    if (href === "/chat") return unreadChatCount;
    if (href === "/friends") return pendingFriendRequestsCount;
    return 0;
  };

  return (
    <nav
      ref={navRef}
      aria-label="Primary workspace navigation"
      onMouseLeave={() => {
        onMouseLeave();
        setOpenGroup(null);
      }}
      className="relative hidden md:flex items-center gap-1 p-1.5 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 backdrop-blur-md"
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

      {DESKTOP_NAV_ENTRIES.map((entry) => {
        const Icon = entry.icon;
        const isActive = activeMenuHref === entry.id;
        const isHovered = hoveredHref === entry.id;
        const pillClass = `relative z-10 inline-flex items-center gap-2 px-3.5 lg:px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
          isActive
            ? "text-white"
            : isHovered || openGroupId === entry.id
              ? "text-indigo-600 dark:text-indigo-400"
              : "text-zinc-600 dark:text-zinc-400"
        }`;

        if (entry.kind === "link") {
          return (
            <Link
              key={entry.id}
              href={entry.href}
              ref={(el) => setMenuItemRef(entry.id, el)}
              onMouseEnter={() => {
                onMouseEnter(entry.id);
                setOpenGroup(null);
              }}
              onFocus={() => onMouseEnter(entry.id)}
              aria-current={isActive ? "page" : undefined}
              className={pillClass}
            >
              <Icon
                className={`h-[17px] w-[17px] shrink-0 transition-transform duration-200 ${
                  isActive || isHovered ? "scale-110" : "scale-100"
                }`}
              />
              <span>{entry.name}</span>
            </Link>
          );
        }

        const isOpen = openGroupId === entry.id;
        const groupBadge = entry.id === "social" ? socialTotalBadge : 0;

        return (
          <div
            key={entry.id}
            ref={(el) => setMenuItemRef(entry.id, el)}
            className="relative"
            onMouseEnter={() => {
              onMouseEnter(entry.id);
              setOpenGroup({ id: entry.id, path: pathname });
            }}
          >
            <button
              type="button"
              onClick={() =>
                setOpenGroup((prev) =>
                  prev?.id === entry.id && prev.path === pathname
                    ? null
                    : { id: entry.id, path: pathname }
                )
              }
              aria-expanded={isOpen}
              aria-haspopup="menu"
              className={pillClass}
            >
              <Icon
                className={`h-[17px] w-[17px] shrink-0 transition-transform duration-200 ${
                  isActive || isHovered || isOpen ? "scale-110" : "scale-100"
                }`}
              />
              <span>{entry.name}</span>
              {groupBadge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-rose-500 text-white"
                  }`}
                >
                  {groupBadge > 99 ? "99+" : groupBadge}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14, ease: "easeOut" }}
                  className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50 w-64"
                >
                  <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-2xl shadow-zinc-900/12 dark:shadow-black/50 p-1.5 space-y-0.5">
                    {entry.items.map((item) => {
                      const SubIcon = item.icon;
                      const isSubActive = pathname.startsWith(item.href);
                      const subBadge = getItemBadge(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setOpenGroup(null)}
                          className={`flex items-center gap-3 px-2.5 py-2 rounded-xl transition-colors ${
                            isSubActive
                              ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                              : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100/90 dark:hover:bg-zinc-800/80"
                          }`}
                        >
                          <span
                            className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isSubActive
                                ? "bg-indigo-600 text-white shadow-xs"
                                : item.accent ||
                                  "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                            }`}
                          >
                            <SubIcon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold truncate">
                                {item.name}
                              </span>
                              {subBadge > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none shrink-0">
                                  {subBadge > 99 ? "99+" : subBadge}
                                </span>
                              )}
                            </span>
                            {item.description && (
                              <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                {item.description}
                              </span>
                            )}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </nav>
  );
}
