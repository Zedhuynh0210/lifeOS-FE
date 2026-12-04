"use client";

import TasksView from "@/components/tasks/tasks-view";
import { useTasksPage } from "@/hooks/tasks/use-tasks-page";

export default function TasksPage() {
  const state = useTasksPage();

  return <TasksView {...state} />;
}
