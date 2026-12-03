"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  ListTodo, 
  Flame, 
  FileText, 
  PanelLeftClose, 
  PanelLeftOpen,
  Sparkles,
  ChevronRight
} from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const menuItems: MenuItem[] = [
  {
    id: "overview",
    name: "Overview",
    desc: "Dashboard",
    icon: LayoutDashboard,
    href: "#overview",
  },
  {
    id: "tasks",
    name: "Tasks",
    desc: "Daily Focus",
    icon: ListTodo,
    href: "#tasks",
  },
  {
    id: "habits",
    name: "Habits",
    desc: "Routines",
    icon: Flame,
    href: "#habits",
  },
  {
    id: "notes",
    name: "Notes",
    desc: "Knowledge",
    icon: FileText,
    href: "#notes",
  },
];

export default function NavigationDrawer() {
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // ScrollSpy: observe sections to update active state as user scrolls
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      for (let i = menuItems.length - 1; i >= 0; i--) {
        const item = menuItems[i];
        const element = document.getElementById(item.id);
        if (element) {
          const top = element.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80; // Offset for fixed top navbar
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
    if (isMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      {/* ============================================================== */}
      {/* DESKTOP FLOATING DRAWER (Dau xuong body ben trai)             */}
      {/* ============================================================== */}
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="hidden md:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col items-start select-none"
        aria-label="Side Navigation Drawer"
      >
        <motion.div
          animate={{
            width: isExpanded ? 204 : 64,
          }}
          transition={{
            type: "spring",
            stiffness: 350,
            damping: 30,
          }}
          className="relative bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-2xl shadow-indigo-500/5 dark:shadow-black/60 rounded-3xl p-2.5 overflow-hidden flex flex-col transition-colors duration-300"
        >
          {/* Ambient subtle glow background */}
          <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/15 dark:bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-emerald-500/15 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Drawer Header & Collapse Toggle */}
          <div className={`flex items-center pb-2 mb-1 border-b border-zinc-100 dark:border-zinc-800/80 px-1.5 pt-0.5 ${isExpanded ? "justify-between" : "justify-center"}`}>
            <AnimatePresence mode="wait">
              {isExpanded ? (
                <motion.div
                  key="drawer-header-expanded"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 overflow-hidden"
                >
                  <div className="p-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Menu
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className={`p-1.5 rounded-xl text-zinc-400 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer ${isExpanded ? "ml-auto" : "mx-auto"}`}
              title={isExpanded ? "Collapse drawer" : "Expand drawer"}
              aria-label={isExpanded ? "Collapse drawer" : "Expand drawer"}
            >
              {isExpanded ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Nav Items List */}
          <nav className="flex flex-col gap-1.5 relative">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const isHovered = hoveredItem === item.id;

              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => scrollToSection(item.id, e)}
                  onMouseEnter={() => setHoveredItem(item.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`group relative flex items-center gap-3 rounded-2xl transition-all duration-200 cursor-pointer ${
                    isExpanded ? "px-3 py-2.5" : "p-2.5 justify-center"
                  }`}
                  title={item.name}
                >
                  {/* SLIDING ACTIVE INDICATOR PILL (Spring motion effect) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeDrawerPill"
                      className="absolute inset-0 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-600/30 -z-10"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                    />
                  )}

                  {/* HOVER HIGHLIGHT (when not active) */}
                  {!isActive && isHovered && (
                    <motion.div
                      layoutId="hoverDrawerPill"
                      className="absolute inset-0 bg-zinc-100 dark:bg-zinc-800/60 rounded-2xl -z-10"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 35,
                      }}
                    />
                  )}

                  {/* Icon */}
                  <motion.div
                    animate={{
                      scale: isActive ? 1.08 : isHovered ? 1.05 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className={`relative z-10 flex items-center justify-center transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                  </motion.div>

                  {/* Text Label & Subtitle (Visible when expanded) */}
                  <AnimatePresence mode="wait">
                    {isExpanded && (
                      <motion.div
                        key="item-text"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.15 }}
                        className="flex flex-col text-left overflow-hidden select-none"
                      >
                        <span
                          className={`text-xs font-semibold tracking-tight transition-colors truncate ${
                            isActive
                              ? "text-white font-bold"
                              : "text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-white"
                          }`}
                        >
                          {item.name}
                        </span>
                        <span
                          className={`text-[10px] tracking-tight leading-none mt-0.5 truncate transition-colors ${
                            isActive
                              ? "text-indigo-150"
                              : "text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-500"
                          }`}
                        >
                          {item.desc}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Small floating tooltip when collapsed */}
                  {!isExpanded && isHovered && (
                    <motion.div
                      initial={{ opacity: 0, x: 10, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 5, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-full ml-3 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] font-semibold rounded-lg shadow-lg shadow-black/20 whitespace-nowrap z-50 pointer-events-none flex items-center gap-1.5"
                    >
                      <span>{item.name}</span>
                      <span className="text-[9px] opacity-70">({item.desc})</span>
                    </motion.div>
                  )}
                </a>
              );
            })}
          </nav>
        </motion.div>
      </motion.aside>

      {/* ============================================================== */}
      {/* MOBILE FLOATING TRIGGER & BOTTOM/SIDE DRAWER                   */}
      {/* ============================================================== */}
      <div className="md:hidden">
        {/* Floating trigger on bottom-left for quick access */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsMobileOpen(!isMobileOpen)}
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

        {/* Mobile slide-up drawer card */}
        <AnimatePresence>
          {isMobileOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileOpen(false)}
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
                    onClick={() => setIsMobileOpen(false)}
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
                        onClick={(e) => scrollToSection(item.id, e)}
                        className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                          isActive
                            ? "bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5 shrink-0" />
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-semibold">{item.name}</span>
                          <span
                            className={`text-[10px] ${
                              isActive ? "text-indigo-150" : "text-zinc-400 dark:text-zinc-500"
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
    </>
  );
}
