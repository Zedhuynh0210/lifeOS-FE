"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Habit {
  id: number;
  name: string;
  streak: number;
  done: boolean;
}

const DEFAULT_HABITS: Habit[] = [
  { id: 1, name: "Morning Meditation", streak: 12, done: true },
  { id: 2, name: "Drink 2.5L Water", streak: 8, done: false },
  { id: 3, name: "Workout / Activity", streak: 5, done: true },
  { id: 4, name: "Code 1 Hour", streak: 21, done: true }
];

export const HABITS_QUERY_KEY = ["habits"] as const;

export function useHabitsQuery() {
  return useQuery<Habit[]>({
    queryKey: HABITS_QUERY_KEY,
    queryFn: async () => {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("lifeos_cached_habits");
        if (saved) {
          try {
            return JSON.parse(saved);
          } catch (e) {}
        }
      }
      return DEFAULT_HABITS;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes cache
  });
}

export function useToggleHabitMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return id;
    },
    // Optimistic Update: Instant toggle in UI with streak calculations
    onMutate: async (toggledId: number) => {
      await queryClient.cancelQueries({ queryKey: HABITS_QUERY_KEY });
      const previousHabits = queryClient.getQueryData<Habit[]>(HABITS_QUERY_KEY) || DEFAULT_HABITS;

      const updatedHabits = previousHabits.map((h) => {
        if (h.id === toggledId) {
          const isDone = !h.done;
          return {
            ...h,
            done: isDone,
            streak: isDone ? h.streak + 1 : Math.max(0, h.streak - 1),
          };
        }
        return h;
      });

      queryClient.setQueryData<Habit[]>(HABITS_QUERY_KEY, updatedHabits);

      if (typeof window !== "undefined") {
        localStorage.setItem("lifeos_cached_habits", JSON.stringify(updatedHabits));
      }

      return { previousHabits };
    },
    onError: (err, id, context) => {
      if (context?.previousHabits) {
        queryClient.setQueryData(HABITS_QUERY_KEY, context.previousHabits);
      }
    },
  });
}
