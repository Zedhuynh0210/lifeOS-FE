import { KanbanColumnConfig, TaskPriority } from "@/types/task";

export const KANBAN_COLUMNS: KanbanColumnConfig[] = [
  {
    id: "TODO",
    title: "To Do",
    dotColor: "bg-zinc-400 dark:bg-zinc-500",
    badgeColor: "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300",
    accentBorder: "border-zinc-300 dark:border-zinc-700",
  },
  {
    id: "IN_PROGRESS",
    title: "In Progress",
    dotColor: "bg-indigo-500",
    badgeColor: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
    accentBorder: "border-indigo-500/40",
  },
  {
    id: "IN_REVIEW",
    title: "In Review",
    dotColor: "bg-amber-500",
    badgeColor: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    accentBorder: "border-amber-500/40",
  },
  {
    id: "DONE",
    title: "Done",
    dotColor: "bg-emerald-500",
    badgeColor: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    accentBorder: "border-emerald-500/40",
  },
];

export const SUGGESTED_TASK_TAGS = [
  "Work",
  "Tech",
  "Design",
  "Health",
  "Finance",
  "Self",
] as const;

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; dot: string; badge: string }
> = {
  urgent: {
    label: "Urgent",
    dot: "bg-rose-500",
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  high: {
    label: "High",
    dot: "bg-orange-500",
    badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  },
  medium: {
    label: "Medium",
    dot: "bg-amber-500",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  low: {
    label: "Low",
    dot: "bg-sky-500",
    badge: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  },
};
