"use client";

import HabitsView from "@/components/habits/habits-view";
import { useHabitsPage } from "@/hooks/habits/use-habits-page";

export default function HabitsPage() {
  const state = useHabitsPage();

  return <HabitsView {...state} />;
}
