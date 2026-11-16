"use client";

import { Check, Flame } from "lucide-react";

export default function HabitsSection() {
  return (
    <section id="habits" className="px-6 py-24 bg-zinc-100 dark:bg-zinc-900/30 border-y border-zinc-200/50 dark:border-zinc-800/50 scroll-mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left mockup column */}
        <div className="habits-mockup tilt-3d lg:col-span-7 order-2 lg:order-1 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 flex flex-col gap-6 text-left shadow-lg">
          {/* Habits Mockup Header */}
          <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500 animate-pulse" />
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Daily Routines Log</h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
              <span>Weekly Summary</span>
            </div>
          </div>

          {/* Habit Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Habit Stats Card */}
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Completion Rate</span>
                  <h4 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">94%</h4>
                </div>
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs">
                  +12%
                </div>
              </div>
              
              {/* Grid Heatmap Simulator */}
              <div>
                <span className="text-[10px] font-semibold text-zinc-500">Habit History (Past 4 Weeks)</span>
                <div className="grid grid-cols-7 gap-1 mt-1.5">
                  {Array.from({ length: 28 }).map((_, idx) => {
                    let colorClass = "bg-zinc-200 dark:bg-zinc-800";
                    if (idx % 5 === 0) colorClass = "bg-emerald-500/30";
                    else if (idx % 3 === 0) colorClass = "bg-emerald-500/60";
                    else if (idx % 2 === 0 || idx > 20) colorClass = "bg-emerald-600";
                    return (
                      <div 
                        key={idx} 
                        className={`w-3.5 h-3.5 rounded-sm ${colorClass} hover:scale-115 transition-transform cursor-pointer`}
                        title={`Day ${idx + 1}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Habit Streaks Cards */}
            <div className="flex flex-col gap-2">
              {[
                { name: "Code daily", tag: "Tech", streak: 21, color: "text-orange-500 bg-orange-500/10" },
                { name: "Read 10 pages", tag: "Book", streak: 12, color: "text-emerald-500 bg-emerald-500/10" },
                { name: "Gym Workout", tag: "Fit", streak: 5, color: "text-indigo-500 bg-indigo-500/10" },
                { name: "Early rise 6AM", tag: "Life", streak: 9, color: "text-yellow-500 bg-yellow-500/10" }
              ].map((habit, idx) => (
                <div key={idx} className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className={`p-1.5 rounded ${habit.color}`}>
                      <Flame className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{habit.name}</div>
                      <span className="text-[9px] text-zinc-400 font-semibold">{habit.tag}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-400">{habit.streak}d streak</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right info column */}
        <div className="habits-text lg:col-span-5 order-1 lg:order-2 flex flex-col gap-6 text-left">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">02</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.15] flex flex-wrap">
            {["Build", "consistent,", "compound", "daily", "habits"].map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-2">
                <span className="inline-block habits-header-word">{word}</span>
              </span>
            ))}
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Consistency compounds. Life OS leverages the science of behavioral streaks to keep you motivated. Easily record habits, build long-term streaks, and monitor progress metrics through simple, beautiful heatmaps.
          </p>
          
          <ul className="flex flex-col gap-3 font-semibold text-sm text-zinc-700 dark:text-zinc-300">
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Daily checkbox checks and counters
            </li>
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Streak counter logs and notifications
            </li>
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              GitHub-style habit completion heatmaps
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
