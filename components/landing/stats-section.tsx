"use client";

interface StatsSectionProps {
  tasksCount: number;
  habitsCount: number;
  notesCount: number;
  latencyCount: number;
}

export default function StatsSection({
  tasksCount,
  habitsCount,
  notesCount,
  latencyCount
}: StatsSectionProps) {
  return (
    <section className="stats-section px-6 py-12 bg-zinc-50/50 dark:bg-zinc-950/40 border-y border-zinc-200/50 dark:border-zinc-900/60 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { number: tasksCount.toLocaleString() + "+", label: "Tasks Completed", desc: "Productivity tracking scale", color: "text-indigo-650 dark:text-indigo-400" },
            { number: habitsCount.toLocaleString() + "+", label: "Habits Tracked", desc: "Atomic routines logged", color: "text-emerald-500" },
            { number: notesCount.toLocaleString() + "+", label: "Notes Synced", desc: "Second brain ideas preserved", color: "text-pink-500" },
            { number: `< ${latencyCount}ms`, label: "Sync Latency", desc: "Lightning fast global sync", color: "text-amber-500" }
          ].map((stat, idx) => (
            <div key={idx} className="stat-card tilt-3d flex flex-col items-center justify-center p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/80 shadow-sm text-center">
              <span className={`text-2xl sm:text-3xl font-black tracking-tight ${stat.color}`}>{stat.number}</span>
              <span className="text-[10px] sm:text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mt-2">{stat.label}</span>
              <span className="text-[9px] sm:text-[10px] text-zinc-455 dark:text-zinc-500 mt-1 leading-normal">{stat.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
