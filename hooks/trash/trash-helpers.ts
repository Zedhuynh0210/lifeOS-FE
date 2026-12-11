import type {
  CalendarHabitItem,
  CalendarNoteItem,
} from "@/types/calendar";
import type { NotificationItem } from "@/types/notification";
import type { KanbanTask } from "@/types/task";
import type { TrashCategory, TrashItem } from "@/types/trash";

export function buildTrashItems(
  deletedTasks: KanbanTask[],
  deletedNotifications: NotificationItem[],
  deletedNotes: CalendarNoteItem[],
  deletedHabits: CalendarHabitItem[]
): TrashItem[] {
  const taskItems: TrashItem[] = deletedTasks.map((task) => ({
    id: task.id,
    type: "task",
    title: task.title,
    description: task.description,
    status: "DELETED",
    deletedAt: task.deletedAt ?? task.updatedAt ?? task.createdAt,
    priority: task.priority,
    tags: task.tags,
  }));

  const notifItems: TrashItem[] = deletedNotifications.map((notif) => ({
    id: notif.id,
    type: "notification",
    title: notif.title,
    description: notif.message,
    status: "DELETED",
    deletedAt: notif.deletedAt ?? notif.updatedAt ?? notif.createdAt,
    notificationType: notif.type,
  }));

  const noteItems: TrashItem[] = deletedNotes.map((note) => ({
    id: note.id,
    type: "note",
    title: note.title,
    description: note.content || undefined,
    status: "DELETED",
    deletedAt: note.deletedAt ?? note.updatedAt ?? note.createdAt,
    tags: note.tags,
  }));

  const habitItems: TrashItem[] = deletedHabits.map((habit) => ({
    id: habit.id,
    type: "habit",
    title: habit.name,
    description: habit.description || undefined,
    status: "DELETED",
    deletedAt: habit.deletedAt ?? habit.updatedAt ?? habit.createdAt,
    color: habit.color,
    tags: [habit.frequency],
  }));

  return [...taskItems, ...notifItems, ...noteItems, ...habitItems].sort(
    (a, b) => {
      const timeA = a.deletedAt ? new Date(a.deletedAt).getTime() : 0;
      const timeB = b.deletedAt ? new Date(b.deletedAt).getTime() : 0;
      return timeB - timeA;
    }
  );
}

export function filterTrashItems(
  allItems: TrashItem[],
  activeCategory: TrashCategory,
  searchQuery: string
): TrashItem[] {
  const q = searchQuery.trim().toLowerCase();
  return allItems.filter((item) => {
    if (activeCategory !== "all" && item.type !== activeCategory) {
      return false;
    }
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });
}
