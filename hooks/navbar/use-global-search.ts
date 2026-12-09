"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTasksQuery } from "@/hooks/queries/use-tasks-queries";
import { useHabitsQuery } from "@/hooks/queries/use-habits-queries";

export type SearchCategory = "all" | "task" | "note" | "habit" | "expense";

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<SearchCategory, "all"> | "page";
  href: string;
  badge?: string;
}

const SAMPLE_NOTES = [
  { id: "n1", title: "Atomic Habits Summary", tag: "Books", time: "2 hours ago" },
  { id: "n2", title: "Next.js 16 & Tailwind v4 Guide", tag: "Coding", time: "Yesterday" },
  { id: "n3", title: "Product Launch Strategy", tag: "Business", time: "3 days ago" },
];

const SAMPLE_EXPENSES = [
  { id: "e1", title: "Cloud Hosting & Domain", category: "Subscriptions", amount: "$24.00" },
  { id: "e2", title: "Groceries & Coffee", category: "Food & Dining", amount: "$48.50" },
  { id: "e3", title: "Gym Membership", category: "Health", amount: "$35.00" },
];

const QUICK_PAGES: SearchResultItem[] = [
  { id: "p-overview", title: "Dashboard Overview", subtitle: "Personal stats & activity summary", category: "page", href: "/dashboard" },
  { id: "p-tasks", title: "Task Manager", subtitle: "Manage daily tasks and priorities", category: "page", href: "/tasks" },
  { id: "p-notes", title: "Knowledge Notes", subtitle: "Browse and edit markdown notes", category: "page", href: "/notes" },
  { id: "p-habits", title: "Habit Tracker", subtitle: "Daily check-ins and streaks", category: "page", href: "/habits" },
  { id: "p-expenses", title: "Expense Tracker", subtitle: "Budgets and personal transactions", category: "page", href: "/expenses" },
  { id: "p-profile", title: "Account Profile", subtitle: "Personal details and avatar", category: "page", href: "/profile" },
  { id: "p-settings", title: "App Settings", subtitle: "Theme, notifications & preferences", category: "page", href: "/profile?settings=1" },
];

export const SEARCH_CATEGORY_TABS: { id: SearchCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "task", label: "Task" },
  { id: "note", label: "Note" },
  { id: "habit", label: "Habit" },
  { id: "expense", label: "Expense" },
];

export function useGlobalSearch(open: boolean, onClose: () => void) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: tasks = [] } = useTasksQuery();
  const { data: habits = [] } = useHabitsQuery();

  const handleClose = useCallback(() => {
    setQuery("");
    setCategory("all");
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [open]);

  const allItems = useMemo<SearchResultItem[]>(() => {
    const taskItems: SearchResultItem[] = tasks.map((t) => ({
      id: `task-${t.id}`,
      title: t.text,
      subtitle: `${t.category} • ${t.done ? "Completed" : "In Progress"}`,
      category: "task",
      href: "/tasks",
      badge: t.priority,
    }));

    const habitItems: SearchResultItem[] = habits.map((h) => ({
      id: `habit-${h.id}`,
      title: h.name,
      subtitle: `${h.streak} day streak • ${h.done ? "Checked in" : "Pending today"}`,
      category: "habit",
      href: "/habits",
      badge: `${h.streak}d`,
    }));

    const noteItems: SearchResultItem[] = SAMPLE_NOTES.map((n) => ({
      id: `note-${n.id}`,
      title: n.title,
      subtitle: `${n.tag} • Updated ${n.time}`,
      category: "note",
      href: "/notes",
      badge: n.tag,
    }));

    const expenseItems: SearchResultItem[] = SAMPLE_EXPENSES.map((e) => ({
      id: `expense-${e.id}`,
      title: e.title,
      subtitle: e.category,
      category: "expense",
      href: "/expenses",
      badge: e.amount,
    }));

    return [...taskItems, ...noteItems, ...habitItems, ...expenseItems, ...QUICK_PAGES];
  }, [tasks, habits]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    return allItems.filter((item) => {
      if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!q) {
        if (category === "all") {
          return item.category === "page" || item.id.endsWith("-1") || item.id.endsWith("1");
        }
        return true;
      }
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
      );
    });
  }, [allItems, category, query]);

  const handleSelect = useCallback(
    (item: SearchResultItem) => {
      handleClose();
      router.push(item.href);
    },
    [handleClose, router]
  );

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length ? (prev + 1) % filteredItems.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length
            ? (prev - 1 + filteredItems.length) % filteredItems.length
            : 0
        );
      } else if (e.key === "Enter" && filteredItems[activeIndex]) {
        e.preventDefault();
        handleSelect(filteredItems[activeIndex]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filteredItems, activeIndex, handleClose, handleSelect]);

  return {
    inputRef,
    query,
    setQuery,
    category,
    setCategory,
    activeIndex,
    setActiveIndex,
    filteredItems,
    handleClose,
    handleSelect,
  };
}

export type UseGlobalSearchReturn = ReturnType<typeof useGlobalSearch>;
