"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Sparkles } from "lucide-react";

export interface DrawerMenuItem {
  id: string;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface NavigationDrawerMobileProps {
  menuItems: DrawerMenuItem[];
  activeSection: string;
  isMobileOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onSelectSection: (id: string, e: React.MouseEvent) => void;
}

export default function NavigationDrawerMobile({
  menuItems,
  activeSection,
  isMobileOpen,
  onToggleOpen,
  onClose,
  onSelectSection,
}: NavigationDrawerMobileProps) {
  return (
    <div className="md:hidden">
      <motion.button
        type="button"
        whileTap={{ scale: 0.95 }}
        onClick={onToggleOpen}
        className="fixed left-4 bottom-5 z-40 flex items-center gap-2 p-3 rounded-full bg-zinc-900/90 dark:bg-white/90 text-white dark:text-zinc-900 shadow-xl shadow-black/30 backdrop-blur-md border border-white/10 dark:border-black/10 cursor-pointer"
        aria-label="Open Navigation Menu"
      >
        <Sparkles className="h-4 w-4 text-indigo-400 dark:text-indigo-600" />
        <span className="text-xs font-bold tracking-tight capitalize">
          {menuItems.find((m) => m.id === activeSection)?.name || "Menu"}
        </span>
        <ChevronRight
          className={`h-3.5 w-3.5 transition-transform duration-200 ${
            isMobileOpen ? "rotate-90" : ""
          }`}
        />
      </motion.button>

      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-45"
            />

            <motion.div
              initial={{ y: 80, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 80, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="fixed left-4 bottom-20 z-50 w-[260px] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-2xl p-2.5 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between px-2 py-1 border-b border-zinc-100 dark:border-zinc-800/80">
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  Quick Navigation
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  Close
                </button>
              </div>

              <div className="flex flex-col gap-1 mt-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;

                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => onSelectSection(item.id, e)}
                      className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                        isActive
                          ? "bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30"
                          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <div className="flex flex-col text-left">
                        <span className="text-sm font-semibold">
                          {item.name}
                        </span>
                        <span
                          className={`text-[10px] ${
                            isActive
                              ? "text-indigo-150"
                              : "text-zinc-400 dark:text-zinc-500"
                          }`}
                        >
                          {item.desc}
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
