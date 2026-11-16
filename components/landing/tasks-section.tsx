"use client";

import { Check, CheckCircle2, Clock, CheckSquare, Sparkles } from "lucide-react";

export default function TasksSection() {
  return (
    <section id="tasks" className="px-6 py-24 max-w-7xl mx-auto scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left info column */}
        <div className="tasks-text lg:col-span-5 flex flex-col gap-6 text-left">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-650 flex items-center justify-center font-bold">01</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.15] flex flex-wrap">
            {["Plan,", "prioritize,", "and", "capture", "tasks", "instantly"].map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-2">
                <span className="inline-block tasks-header-word">{word}</span>
              </span>
            ))}
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Take control of your focus. Categorize tasks by domains (Work, Design, Personal), assign clear urgency weights, and track your daily productivity metrics dynamically.
          </p>
          
          <ul className="flex flex-col gap-3 font-semibold text-sm text-zinc-700 dark:text-zinc-300">
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-indigo-500/10 text-indigo-650 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Timeboxed priority tags (High, Medium, Low)
            </li>
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-indigo-500/10 text-indigo-650 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Category tagging for context filtering
            </li>
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-indigo-500/10 text-indigo-650 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Real-time completion percentage metrics
            </li>
          </ul>
        </div>

        {/* Right mockup column */}
        <div className="tasks-mockup tilt-3d lg:col-span-7 p-6 rounded-2xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60 flex flex-col gap-6 text-left shadow-lg">
          {/* Kanban Mockup Header */}
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Kanban Workspace</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-mono">
              <span>Task Tracker</span>
            </div>
          </div>

          {/* Simulated Kanban Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Column: To Do */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                <span>To Do</span>
                <span className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">2</span>
              </div>
              
              {/* Task Card */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm flex flex-col gap-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-snug">Prepare slide deck for client pitch</span>
                  <span className="text-[8px] font-extrabold px-1.5 py-0.5 bg-red-500/10 text-red-600 rounded-full">HIGH</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2">
                  <span className="font-bold text-indigo-600">#Work</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> 2d left</span>
                </div>
              </div>

              {/* Task Card */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm flex flex-col gap-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-snug">Buy ingredients for weekly mealprep</span>
                  <span className="text-[8px] font-extrabold px-1.5 py-0.5 bg-zinc-500/10 text-zinc-500 rounded-full">LOW</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2">
                  <span className="font-bold text-indigo-650">#Life</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Sunday</span>
                </div>
              </div>
            </div>

            {/* Column: In Progress */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                <span>In Progress</span>
                <span className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">1</span>
              </div>

              {/* Task Card */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-indigo-500/40 dark:border-indigo-500/20 shadow-sm flex flex-col gap-3 hover:border-indigo-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-indigo-500" />
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-snug">Refactor API call using Axios client</span>
                  <span className="text-[8px] font-extrabold px-1.5 py-0.5 bg-yellow-500/10 text-yellow-600 rounded-full">MED</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2">
                  <span className="font-bold text-indigo-650">#Tech</span>
                  <span className="flex items-center gap-1 text-indigo-500 font-semibold"><Sparkles className="h-3 w-3" /> Active</span>
                </div>
              </div>
            </div>

            {/* Column: Completed */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                <span>Completed</span>
                <span className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">2</span>
              </div>

              {/* Task Card (Done) */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950/40 border border-zinc-200/30 dark:border-zinc-800/30 shadow-sm flex flex-col gap-3 opacity-60">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-400 line-through leading-snug">Gym workout (Push session)</span>
                  <span className="text-[8px] font-extrabold px-1.5 py-0.5 bg-zinc-500/10 text-zinc-500 rounded-full">HIGH</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-405 mt-2">
                  <span className="font-bold text-zinc-405">#Health</span>
                  <span className="text-emerald-500 font-bold flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Done</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
