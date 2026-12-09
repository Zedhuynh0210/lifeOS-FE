import type { TaskPriority } from "@/types/task";

export type TrashItemType =
  | "task"
  | "notification"
  | "note"
  | "note-folder"
  | "habit"
  | "expense";

export type TrashCategory =
  | "all"
  | "task"
  | "notification"
  | "note"
  | "habit"
  | "expense";

export interface TrashItem {
  id: string;
  type: TrashItemType;
  title: string;
  description?: string;
  status: "DELETED";
  deletedAt?: string | null;
  priority?: TaskPriority;
  notificationType?: string;
  color?: string;
  tags?: string[];
  meta?: string;
}
