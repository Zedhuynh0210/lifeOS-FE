"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  ArrowRight, 
  Check, 
  Flame, 
  Brain, 
  CheckSquare 
} from "lucide-react";

interface HeroSectionProps {
  tasks: Array<{ id: number; text: string; category: string; priority: string; done: boolean }>;
  toggleTask: (id: number) => void;
  taskProgressPercentage: number;
  habits: Array<{ id: number; name: string; streak: number; done: boolean }>;
  toggleHabit: (id: number) => void;
  habitProgressPercentage: number;
  notesList: Array<{ id: number; title: string; tag: string; time: string; content: string }>;
  activeNoteId: number;
  setActiveNoteId: (id: number) => void;
  activeNote: { id: number; title: string; tag: string; time: string; content: string };
  editorMode: "code" | "preview";
  setEditorMode: (mode: "code" | "preview") => void;
  handleNoteContentChange: (content: string) => void;
}

export default function HeroSection({
  tasks,
  toggleTask,
  taskProgressPercentage,
  habits,
  toggleHabit,
  habitProgressPercentage,
  notesList,
  activeNoteId,
  setActiveNoteId,
}: HeroSectionProps) {
  return (
    <section id="overview" className="relative px-6 py-20 md:py-32 flex flex-col items-center text-center overflow-hidden scroll-mt-24">
      {/* Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[350px] h-[350px] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[300px] h-[300px] bg-pink-500/10 dark:bg-pink-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Hero Content */}
      <div className="relative max-w-4xl mx-auto flex flex-col items-center gap-6 z-10">
        {/* Tagline */}
        <div className="hero-tagline inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-semibold tracking-wide border border-indigo-200/30 dark:border-indigo-500/20 backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span>Personal Operating System</span>
        </div>

        {/* Title */}
        <h1 className="hero-title text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] text-zinc-900 dark:text-white">
          {["Master", "Your", "Day,"].map((word, i) => (
            <span key={i} className="inline-block overflow-hidden mr-3">
              <span className="inline-block word-reveal">{word}</span>
            </span>
          ))}
          <br />
          <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 bg-clip-text text-transparent inline-flex flex-wrap justify-center">
            {["Own", "Your", "Life"].map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-3">
                <span className="inline-block word-reveal">{word}</span>
              </span>
            ))}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="hero-subtitle max-w-2xl text-lg md:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed mt-2">
          A premium, secure personal dashboard to orchestrate your tasks, build atomic habits, and construct your digital second brain.
        </p>

        {/* CTAs */}
        <div className="hero-ctas flex flex-col sm:flex-row gap-4 mt-6 w-full sm:w-auto justify-center">
          <Link href="/register" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white text-base font-semibold px-8 py-6 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-200 group">
              Build Your System
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <a href="#tasks" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto text-base font-semibold px-8 py-6 rounded-xl border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
              Explore Features
            </Button>
          </a>
        </div>
      </div>

      {/* INTERACTIVE DASHBOARD MOCKUP */}
      <div className="hero-mockup tilt-3d relative mt-16 md:mt-24 w-full max-w-5xl mx-auto px-4 md:px-0 z-10">
        {/* Ambient border ring */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-emerald-500/10 rounded-2xl blur-xl opacity-60 dark:opacity-40 -z-10 scale-[1.01]" />

        <div className="bg-white dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
          {/* Mockup Topbar */}
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 bg-zinc-50/50 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-red-400/80 shrink-0" />
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-yellow-400/80 shrink-0" />
              <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-green-400/80 shrink-0" />
              <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono ml-2 sm:ml-4 select-none truncate">dashboard.lifeos.app</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 shrink-0">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-xs font-semibold hidden sm:inline">Live Interactive Mockup</span>
              <span className="text-[11px] font-semibold sm:hidden">Live</span>
            </div>
          </div>

          {/* Mockup Dashboard Grid */}
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            
            {/* Column 1: Daily Tasks */}
            <div className="flex flex-col gap-4 bg-zinc-50/50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-100 dark:border-zinc-900">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-indigo-500" />
                  Task Manager
                </h3>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-full">
                  {taskProgressPercentage}% done
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  style={{ width: `${taskProgressPercentage}%` }} 
                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                />
              </div>

              <div className="flex flex-col gap-2">
                {tasks.map((todo) => (
                  <div 
                    key={todo.id} 
                    onClick={() => toggleTask(todo.id)}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/80 hover:border-zinc-200 dark:hover:border-zinc-700 transition-all cursor-pointer select-none group"
                  >
                    <div className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                      todo.done 
                        ? "bg-indigo-600 border-indigo-600 text-white" 
                        : "border-zinc-300 dark:border-zinc-700 group-hover:border-indigo-500"
                    }`}>
                      {todo.done && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                    <span className={`text-xs flex-1 transition-all ${
                      todo.done ? "line-through text-zinc-400 dark:text-zinc-500" : "text-zinc-700 dark:text-zinc-200 font-medium"
                    }`}>
                      {todo.text}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                      todo.priority === "High" 
                        ? "bg-red-500/10 text-red-600 dark:text-red-400" 
                        : todo.priority === "Medium"
                        ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                        : "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400"
                    }`}>
                      {todo.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Habits Routine */}
            <div className="flex flex-col gap-4 bg-zinc-50/50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-100 dark:border-zinc-900">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <Flame className="h-4 w-4 text-emerald-500 animate-pulse" />
                  Atomic Habits
                </h3>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  {habitProgressPercentage}% complete
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  style={{ width: `${habitProgressPercentage}%` }} 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                />
              </div>

              <div className="flex flex-col gap-2">
                {habits.map((habit) => (
                  <div 
                    key={habit.id}
                    onClick={() => toggleHabit(habit.id)}
                    className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/80 hover:border-zinc-200 dark:hover:border-zinc-700 transition-all cursor-pointer select-none group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center transition-all ${
                        habit.done
                          ? "bg-emerald-500 border-emerald-500 text-white shadow-sm"
                          : "border-zinc-300 dark:border-zinc-700 group-hover:border-emerald-500"
                      }`}>
                        {habit.done && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{habit.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Flame className={`h-3.5 w-3.5 ${habit.done ? "text-orange-500 fill-orange-500" : "text-zinc-300 dark:text-zinc-600"}`} />
                      <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-400">{habit.streak}d</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-center">
                <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold leading-relaxed">
                  💡 Tip: Complete small tasks morning and night to lock in streaks!
                </p>
              </div>
            </div>

            {/* Column 3: Markdown Notes */}
            <div className="flex flex-col gap-4 bg-zinc-50/50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-100 dark:border-zinc-900">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <Brain className="h-4 w-4 text-pink-500" />
                  Second Brain
                </h3>
                <span className="text-[10px] text-pink-600 dark:text-pink-400 font-bold bg-pink-500/10 px-2 py-0.5 rounded-full">
                  Markdown Notes
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {notesList.map((note) => (
                  <div 
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={`p-3 rounded-lg border transition-all cursor-pointer group ${
                      note.id === activeNoteId
                        ? "bg-white dark:bg-zinc-900 border-indigo-500 shadow-sm"
                        : "bg-white dark:bg-zinc-900/60 border-zinc-100 dark:border-zinc-800/80 hover:border-zinc-200 dark:hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold truncate max-w-[120px] ${
                        note.id === activeNoteId ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-700 dark:text-zinc-300"
                      }`}>
                        {note.title}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-500">
                        {note.tag}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[9px] text-zinc-400">{note.time}</span>
                      <span className="text-[9px] text-zinc-500 font-mono">[[link]]</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
