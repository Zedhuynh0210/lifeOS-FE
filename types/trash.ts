import type { TaskPriority } from "@/types/task";

export type TrashItemType =
  | "task"
  | "notification"
  | "note"
  | "habit"
  | "expense";

export type TrashCategory = "all" | TrashItemType;

export interface TrashItem {
  id: string;
  type: TrashItemType;
  title: string;
  description?: string;
  status: "DELETED";
  deletedAt?: string | null;
  priority?: TaskPriority;
  notificationType?: string;
  tags?: string[];
  meta?: string;
}
