"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  ListTodo,
  Flame,
  ShieldAlert,
  CheckCheck,
  Sparkles,
} from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { useTasksQuery } from "@/hooks/queries/use-tasks-queries";
import { useHabitsQuery } from "@/hooks/queries/use-habits-queries";
import { UserProfile } from "@/types/auth";

interface NotificationItem {
  id: string;
  type: "task" | "habit" | "security";
  title: string;
  description: string;
  time: string;
  href: string;
}

interface NotificationsDropdownProps {
  user: UserProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function NotificationsDropdown({
  user,
  open,
  onOpenChange,
}: NotificationsDropdownProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const { data: tasks = [] } = useTasksQuery();
  const { data: habits = [] } = useHabitsQuery();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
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

  const notifications = useMemo<NotificationItem[]>(() => {
    const items: NotificationItem[] = [];

    // Pending tasks reminders (prioritize High/Medium)
    const pendingTasks = tasks.filter((t) => !t.done).slice(0, 3);
    pendingTasks.forEach((task) => {
      items.push({
        id: `notif-task-${task.id}`,
        type: "task",
        title: task.text,
        description: `${task.priority} priority • ${task.category} task due soon`,
        time: "Today",
        href: "/tasks",
      });
    });

    // Pending daily habits
    const pendingHabits = habits.filter((h) => !h.done).slice(0, 2);
    pendingHabits.forEach((habit) => {
      items.push({
        id: `notif-habit-${habit.id}`,
        type: "habit",
        title: `Complete "${habit.name}"`,
        description: `Keep your ${habit.streak}-day streak alive today`,
        time: "Daily",
        href: "/habits",
      });
    });

    // Account security reminder for Google accounts without password
    if (user?.hasPassword === false) {
      items.push({
        id: "notif-security-password",
        type: "security",
        title: "Set up account password",
        description: "Add a password to also sign in with email & password",
        time: "Account",
        href: "/profile",
      });
    }

    return items;
  }, [tasks, habits, user?.hasPassword]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;
  const visibleNotifications =
    filter === "unread"
      ? notifications.filter((n) => !readIds.includes(n.id))
      : notifications;

  const handleMarkAllRead = () => {
    setReadIds(notifications.map((n) => n.id));
  };

  const handleItemClick = (item: NotificationItem) => {
    if (!readIds.includes(item.id)) {
      setReadIds((prev) => [...prev, item.id]);
    }
    onOpenChange(false);
    router.push(item.href);
  };

  const renderIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "task":
        return (
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
            <ListTodo className="h-4 w-4" />
          </div>
        );
      case "habit":
        return (
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
            <Flame className="h-4 w-4" />
          </div>
        );
      case "security":
        return (
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <ShieldAlert className="h-4 w-4" />
          </div>
        );
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <Tooltip content="Notifications">
        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-label="Notifications"
          aria-expanded={open}
          className={`relative h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
            open
              ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
          }`}
        >
          <Bell className="h-[19px] w-[19px]" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600 dark:bg-indigo-400 ring-2 ring-white dark:ring-zinc-950" />
            </span>
          )}
        </button>
      </Tooltip>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white/95 dark:bg-zinc-950/95 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl shadow-zinc-900/10 dark:shadow-black/70 z-50 backdrop-blur-xl overflow-hidden"
          >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 px-3 py-2 border-b border-zinc-100 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40">
                {(["all", "unread"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      filter === tab
                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* List */}
              <div className="max-h-80 overflow-y-auto p-1.5">
                {visibleNotifications.length === 0 ? (
                  <div className="py-10 flex flex-col items-center justify-center text-center gap-2">
                    <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-400">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      You&apos;re all caught up!
                    </p>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                      No unread tasks or habit reminders right now.
                    </p>
                  </div>
                ) : (
                  <ul className="flex flex-col gap-0.5">
                    {visibleNotifications.map((item) => {
                      const isRead = readIds.includes(item.id);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleItemClick(item)}
                            className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                              isRead
                                ? "opacity-65 hover:opacity-100 hover:bg-zinc-100/70 dark:hover:bg-zinc-900/70"
                                : "bg-indigo-50/50 dark:bg-indigo-500/[0.06] hover:bg-indigo-50 dark:hover:bg-indigo-500/12"
                            }`}
                          >
                            {renderIcon(item.type)}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                  {item.title}
                                </p>
                                <span className="text-[10px] font-medium text-zinc-400 shrink-0">
                                  {item.time}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                                {item.description}
                              </p>
                            </div>
                            {!isRead && (
                              <span className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400 mt-1.5 shrink-0" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
