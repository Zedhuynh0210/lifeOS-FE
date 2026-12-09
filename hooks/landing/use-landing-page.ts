"use client";

import { useState, useEffect, useRef } from "react";
import {
  useTasksQuery,
  useToggleTaskMutation,
} from "@/hooks/queries/use-tasks-queries";
import {
  useHabitsQuery,
  useToggleHabitMutation,
} from "@/hooks/queries/use-habits-queries";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { initLandingAnimations } from "@/hooks/landing/landing-animations";

const INITIAL_LANDING_NOTES = [
  {
    id: 1,
    title: "Atomic Habits Summary",
    tag: "Books",
    time: "2 hours ago",
    content: `# Atomic Habits Summary

## Core Principles
- **1% better every day**: Compounding improvement is massive.
- **Systems > Goals**: You fall to the level of your systems.

## The 4 Laws of Behavior Change
1. Make it obvious
2. Make it attractive
3. Make it easy
4. Make it satisfying

[[My Daily Habit Loop]]`,
  },
  {
    id: 2,
    title: "Next.js 15 & Tailwind v4 Guide",
    tag: "Coding",
    time: "Yesterday",
    content: `# Next.js 15 & Tailwind v4 Guide

## Tailwind v4 Features
- CSS-first configuration.
- Native support for \`@import "tailwindcss"\`.
- Blazing fast performance.

## Next.js 15 Features
- Async request APIs.
- Improved caching behavior by default.`,
  },
  {
    id: 3,
    title: "Product Launch Strategy",
    tag: "Business",
    time: "3 days ago",
    content: `# Product Launch Strategy

## Phase 1: Pre-launch
- Build landing page for the SaaS.
- Setup Stripe payment gateways.

## Phase 2: Launch Day
- Submit to Product Hunt.
- Post on Twitter/X.`,
  },
];

export function useLandingPage() {
  const isMounted = useIsMounted();
  const [dismissedSetPassword, setDismissedSetPassword] = useState(false);

  const showSetPasswordModal =
    isMounted &&
    !dismissedSetPassword &&
    (localStorage.getItem("is_google_register") === "true" ||
      localStorage.getItem("prompt_set_password") === "true");

  const { data: tasks = [] } = useTasksQuery();
  const toggleTaskMutation = useToggleTaskMutation();
  const toggleTask = (id: number) => toggleTaskMutation.mutate(id);

  const completedTasksCount = tasks.filter((t) => t.done).length;
  const totalTasksCount = tasks.length || 1;
  const taskProgressPercentage = Math.round(
    (completedTasksCount / totalTasksCount) * 100
  );

  const { data: habits = [] } = useHabitsQuery();
  const toggleHabitMutation = useToggleHabitMutation();
  const toggleHabit = (id: number) => toggleHabitMutation.mutate(id);

  const completedHabitsCount = habits.filter((h) => h.done).length;
  const habitProgressPercentage = habits.length
    ? Math.round((completedHabitsCount / habits.length) * 100)
    : 0;

  const [editorMode, setEditorMode] = useState<"code" | "preview">("code");
  const [activeNoteId, setActiveNoteId] = useState(1);
  const [notesList, setNotesList] = useState(INITIAL_LANDING_NOTES);

  const [tasksCount, setTasksCount] = useState(0);
  const [habitsCount, setHabitsCount] = useState(0);
  const [notesCount, setNotesCount] = useState(0);
  const [latencyCount, setLatencyCount] = useState(150);

  const activeNote =
    notesList.find((n) => n.id === activeNoteId) || notesList[0];

  const handleNoteContentChange = (content: string) => {
    setNotesList((prev) =>
      prev.map((n) => (n.id === activeNoteId ? { ...n, content } : n))
    );
  };

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    return initLandingAnimations(containerRef.current, {
      setTasksCount,
      setHabitsCount,
      setNotesCount,
      setLatencyCount,
    });
  }, []);

  return {
    containerRef,
    showSetPasswordModal,
    dismissSetPasswordModal: () => setDismissedSetPassword(true),
    tasks,
    toggleTask,
    taskProgressPercentage,
    habits,
    toggleHabit,
    habitProgressPercentage,
    notesList,
    activeNoteId,
    setActiveNoteId,
    activeNote,
    editorMode,
    setEditorMode,
    handleNoteContentChange,
    tasksCount,
    habitsCount,
    notesCount,
    latencyCount,
  };
}

export type UseLandingPageReturn = ReturnType<typeof useLandingPage>;
