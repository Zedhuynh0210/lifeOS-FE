"use client";

import Link from "next/link";
import {
  ListTodo,
  Flame,
  CheckCircle2,
  Circle,
  ArrowUpRight,
} from "lucide-react";
import type { Task } from "@/hooks/queries/use-tasks-queries";
import type { Habit } from "@/hooks/queries/use-habits-queries";

export function TodayTasksWidget({
  tasks,
  onToggleTask,
}: {
  tasks: Task[];
  onToggleTask: (taskId: number) => void;
}) {
  return (
    <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <ListTodo className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Today&apos;s Tasks
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Click to quickly mark complete
            </p>
          </div>
        </div>
        <Link
          href="/tasks"
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="flex flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.id}>
            <button
              type="button"
              onClick={() => onToggleTask(task.id)}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {task.done ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="h-4.5 w-4.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                )}
                <span
                  className={`text-sm font-medium truncate ${
                    task.done
                      ? "line-through text-zinc-400 dark:text-zinc-500"
                      : "text-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {task.text}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                  task.priority === "High"
                    ? "bg-red-500/10 text-red-600 dark:text-red-400"
                    : task.priority === "Medium"
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {task.priority}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DailyHabitsWidget({
  habits,
  onToggleHabit,
}: {
  habits: Habit[];
  onToggleHabit: (habitId: number) => void;
}) {
  return (
    <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 p-5 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Flame className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Daily Habits
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Stay consistent to build your streak
            </p>
          </div>
        </div>
        <Link
          href="/habits"
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="flex flex-col gap-2">
        {habits.map((habit) => (
          <li key={habit.id}>
            <button
              type="button"
              onClick={() => onToggleHabit(habit.id)}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {habit.done ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="h-4.5 w-4.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                )}
                <span
                  className={`text-sm font-medium truncate ${
                    habit.done
                      ? "text-zinc-500 dark:text-zinc-400"
                      : "text-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {habit.name}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                <Flame className="h-3 w-3" />
                {habit.streak}d
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
