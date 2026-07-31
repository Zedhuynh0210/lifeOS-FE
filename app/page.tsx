"use client";

import { useState, useEffect, useRef } from "react";
import Navbar from "@/components/navbar";
import SetPasswordModal from "@/components/auth/set-password-modal";

// Modular Section Components
import HeroSection from "@/components/landing/hero-section";
import StatsSection from "@/components/landing/stats-section";
import TasksSection from "@/components/landing/tasks-section";
import HabitsSection from "@/components/landing/habits-section";
import NotesSection from "@/components/landing/notes-section";
import CtaSection from "@/components/landing/cta-section";
import FooterSection from "@/components/landing/footer-section";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isGoogleRegister = localStorage.getItem("is_google_register");
      if (isGoogleRegister === "true") {
        setShowSetPasswordModal(true);
      }
    }
  }, []);

  // --- MOCK INTERACTIVE STATES ---

  // 1. Tasks Mock State
  const [tasks, setTasks] = useState([
    { id: 1, text: "Design UI dashboard mockup", category: "Design", priority: "High", done: true },
    { id: 2, text: "Review Next.js 15 async API docs", category: "Tech", priority: "Medium", done: false },
    { id: 3, text: "Gym workout (Leg Day routine)", category: "Health", priority: "High", done: true },
    { id: 4, text: "Draft quarterly business review", category: "Work", priority: "Low", done: false },
    { id: 5, text: "Read Atomic Habits (Chapter 3)", category: "Self", priority: "Medium", done: false }
  ]);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const activeTasksCount = tasks.filter(t => !t.done).length;
  const completedTasksCount = tasks.filter(t => t.done).length;
  const totalTasksCount = tasks.length;
  const taskProgressPercentage = Math.round((completedTasksCount / totalTasksCount) * 100);

  // 2. Habits Mock State
  const [habits, setHabits] = useState([
    { id: 1, name: "Morning Meditation", streak: 12, done: true },
    { id: 2, name: "Drink 2.5L Water", streak: 8, done: false },
    { id: 3, name: "Workout / Activity", streak: 5, done: true },
    { id: 4, name: "Code 1 Hour", streak: 21, done: true }
  ]);

  const toggleHabit = (id: number) => {
    setHabits(habits.map(h => {
      if (h.id === id) {
        const isDone = !h.done;
        return {
          ...h,
          done: isDone,
          streak: isDone ? h.streak + 1 : Math.max(0, h.streak - 1)
        };
      }
      return h;
    }));
  };

  const completedHabitsCount = habits.filter(h => h.done).length;
  const habitProgressPercentage = Math.round((completedHabitsCount / habits.length) * 100);

  // 3. Notes Mock State
  const [editorMode, setEditorMode] = useState<"code" | "preview">("code");
  const [activeNoteId, setActiveNoteId] = useState(1);
  const [notesList, setNotesList] = useState([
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

[[My Daily Habit Loop]]`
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
- Improved caching behavior by default.`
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
- Post on Twitter/X.`
    }
  ]);

  const [tasksCount, setTasksCount] = useState(0);
  const [habitsCount, setHabitsCount] = useState(0);
  const [notesCount, setNotesCount] = useState(0);
  const [latencyCount, setLatencyCount] = useState(150);

  const activeNote = notesList.find(n => n.id === activeNoteId) || notesList[0];

  const handleNoteContentChange = (content: string) => {
    setNotesList(notesList.map(n => n.id === activeNoteId ? { ...n, content } : n));
  };

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activeListeners: Array<{ el: HTMLElement; move: (e: MouseEvent) => void; leave: () => void }> = [];

    const ctx = gsap.context(() => {
      // 1. Hero Entrance Animations
      gsap.from(".hero-tagline", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out"
      });

      gsap.from(".word-reveal", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        delay: 0.1,
        stagger: 0.08,
        ease: "power4.out"
      });

      gsap.from(".hero-subtitle", {
        y: 25,
        opacity: 0,
        duration: 0.8,
        delay: 0.2,
        ease: "power3.out"
      });

      gsap.from(".hero-ctas", {
        y: 15,
        opacity: 0,
        duration: 0.6,
        delay: 0.3,
        ease: "power3.out"
      });

      gsap.from(".hero-mockup", {
        y: 40,
        opacity: 0,
        scale: 0.98,
        duration: 1.0,
        delay: 0.4,
        ease: "power3.out"
      });

      // 2. ScrollTrigger for Stats Section & Counters
      gsap.from(".stat-card", {
        scrollTrigger: {
          trigger: ".stats-section",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out"
      });

      const statsVal = { tasks: 0, habits: 0, notes: 0, latency: 150 };
      gsap.to(statsVal, {
        scrollTrigger: {
          trigger: ".stats-section",
          start: "top 95%",
          toggleActions: "play none none none"
        },
        tasks: 1240580,
        habits: 852900,
        notes: 3400200,
        latency: 45,
        duration: 2.0,
        ease: "power2.out",
        onUpdate: () => {
          setTasksCount(Math.floor(statsVal.tasks));
          setHabitsCount(Math.floor(statsVal.habits));
          setNotesCount(Math.floor(statsVal.notes));
          setLatencyCount(Math.floor(statsVal.latency));
        }
      });

      // 3. ScrollTrigger for Tasks Section
      gsap.from(".tasks-text", {
        scrollTrigger: {
          trigger: "#tasks",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        x: -40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      });

      gsap.from(".tasks-mockup", {
        scrollTrigger: {
          trigger: "#tasks",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        x: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      });

      // 4. ScrollTrigger for Habits Section
      gsap.from(".habits-mockup", {
        scrollTrigger: {
          trigger: "#habits",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        x: -40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      });

      gsap.from(".habits-text", {
        scrollTrigger: {
          trigger: "#habits",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        x: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      });

      // 5. ScrollTrigger for Notes Section
      gsap.from(".notes-text", {
        scrollTrigger: {
          trigger: "#notes",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        x: -40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      });

      gsap.from(".notes-mockup", {
        scrollTrigger: {
          trigger: "#notes",
          start: "top 85%",
          toggleActions: "play none none none"
        },
        x: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
      });

      // 5.5. ScrollTrigger for Section Headers Word slide-up
      const sectionHeaderTriggers = [
        { trigger: "#tasks", target: ".tasks-header-word" },
        { trigger: "#habits", target: ".habits-header-word" },
        { trigger: "#notes", target: ".notes-header-word" }
      ];

      sectionHeaderTriggers.forEach(({ trigger, target }) => {
        gsap.from(target, {
          scrollTrigger: {
            trigger: trigger,
            start: "top 80%",
            toggleActions: "play none none none"
          },
          y: 35,
          opacity: 0,
          duration: 0.8,
          stagger: 0.05,
          ease: "power4.out"
        });
      });

      // 6. Interactive 3D Tilt Effect on mousemove for elements with class "tilt-3d"
      const tilts = document.querySelectorAll(".tilt-3d");
      tilts.forEach((tilt) => {
        const el = tilt as HTMLElement;
        el.style.transformStyle = "preserve-3d";
        el.style.perspective = "1000px";

        const handleMouseMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          const rotateX = ((centerY - y) / centerY) * 10;
          const rotateY = ((x - centerX) / centerX) * -10;

          gsap.to(el, {
            rotateX: rotateX,
            rotateY: rotateY,
            scale: 1.015,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto"
          });
        };

        const handleMouseLeave = () => {
          gsap.to(el, {
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            duration: 0.5,
            ease: "power2.out",
            overwrite: "auto"
          });
        };

        el.addEventListener("mousemove", handleMouseMove);
        el.addEventListener("mouseleave", handleMouseLeave);
        activeListeners.push({ el, move: handleMouseMove, leave: handleMouseLeave });
      });

    }, containerRef);

    return () => {
      ctx.revert();
      activeListeners.forEach(({ el, move, leave }) => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      });
    };
  }, []);

  return (
    <div ref={containerRef} className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 overflow-x-hidden">
      {/* Header / Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col pt-20">

        {/* HERO SECTION */}
        <HeroSection
          tasks={tasks}
          toggleTask={toggleTask}
          taskProgressPercentage={taskProgressPercentage}
          habits={habits}
          toggleHabit={toggleHabit}
          habitProgressPercentage={habitProgressPercentage}
          notesList={notesList}
          activeNoteId={activeNoteId}
          setActiveNoteId={setActiveNoteId}
          activeNote={activeNote}
          editorMode={editorMode}
          setEditorMode={setEditorMode}
          handleNoteContentChange={handleNoteContentChange}
        />

        {/* STATS SECTION */}
        <StatsSection
          tasksCount={tasksCount}
          habitsCount={habitsCount}
          notesCount={notesCount}
          latencyCount={latencyCount}
        />

        {/* TASKS MODULE SECTION */}
        <TasksSection />

        {/* HABITS MODULE SECTION */}
        <HabitsSection />

        {/* NOTES MODULE SECTION */}
        <NotesSection
          notesList={notesList}
          activeNoteId={activeNoteId}
          setActiveNoteId={setActiveNoteId}
          activeNote={activeNote}
          editorMode={editorMode}
          setEditorMode={setEditorMode}
          handleNoteContentChange={handleNoteContentChange}
        />

        {/* SECURE DATABASE CTA */}
        <CtaSection />

      </main>

      {/* Footer */}
      <FooterSection />

      <SetPasswordModal
        showModal={showSetPasswordModal}
        onClose={() => setShowSetPasswordModal(false)}
      />
    </div>
  );
}
