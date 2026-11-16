"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Task {
  id: number;
  text: string;
  category: string;
  priority: string;
  done: boolean;
}

const DEFAULT_TASKS: Task[] = [
  { id: 1, text: "Design UI dashboard mockup", category: "Design", priority: "High", done: true },
  { id: 2, text: "Review Next.js 15 async API docs", category: "Tech", priority: "Medium", done: false },
  { id: 3, text: "Gym workout (Leg Day routine)", category: "Health", priority: "High", done: true },
  { id: 4, text: "Draft quarterly business review", category: "Work", priority: "Low", done: false },
  { id: 5, text: "Read Atomic Habits (Chapter 3)", category: "Self", priority: "Medium", done: false }
];

export const TASKS_QUERY_KEY = ["tasks"] as const;

export function useTasksQuery() {
  return useQuery<Task[]>({
    queryKey: TASKS_QUERY_KEY,
    queryFn: async () => {
      // In-browser cached state fallback
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("lifeos_cached_tasks");
        if (saved) {
          try {
            return JSON.parse(saved);
          } catch (e) {}
        }
      }
      return DEFAULT_TASKS;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes cache
  });
}

export function useToggleTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      // Simulated or real API call
      return id;
    },
    // Optimistic Update: Update UI instantly (0ms delay) before request completes
    onMutate: async (toggledId: number) => {
      await queryClient.cancelQueries({ queryKey: TASKS_QUERY_KEY });
      const previousTasks = queryClient.getQueryData<Task[]>(TASKS_QUERY_KEY) || DEFAULT_TASKS;

      const updatedTasks = previousTasks.map((t) =>
        t.id === toggledId ? { ...t, done: !t.done } : t
      );

      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, updatedTasks);

      if (typeof window !== "undefined") {
        localStorage.setItem("lifeos_cached_tasks", JSON.stringify(updatedTasks));
      }

      return { previousTasks };
    },
    onError: (err, id, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(TASKS_QUERY_KEY, context.previousTasks);
      }
    },
  });
}
