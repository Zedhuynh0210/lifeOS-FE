import type { CalendarNoteFolder } from "@/types/calendar";
import type { NotificationItem } from "@/types/notification";
import type { KanbanTask } from "@/types/task";
import type { TrashCategory, TrashItem } from "@/types/trash";

export function buildTrashItems(
  deletedTasks: KanbanTask[],
  deletedNotifications: NotificationItem[],
  deletedNoteFolders: CalendarNoteFolder[]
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

  const noteFolderItems: TrashItem[] = deletedNoteFolders.map((folder) => ({
    id: folder.id,
    type: "note-folder",
    title: folder.name,
    description:
      "Note folder — restore to bring it back to your Notes workspace.",
    status: "DELETED",
    deletedAt: folder.deletedAt ?? folder.createdAt,
    color: folder.color,
  }));

  return [...taskItems, ...notifItems, ...noteFolderItems].sort((a, b) => {
    const timeA = a.deletedAt ? new Date(a.deletedAt).getTime() : 0;
    const timeB = b.deletedAt ? new Date(b.deletedAt).getTime() : 0;
    return timeB - timeA;
  });
}

export function filterTrashItems(
  allItems: TrashItem[],
  activeCategory: TrashCategory,
  searchQuery: string
): TrashItem[] {
  const q = searchQuery.trim().toLowerCase();
  return allItems.filter((item) => {
    if (activeCategory !== "all") {
      if (activeCategory === "note") {
        if (item.type !== "note" && item.type !== "note-folder") return false;
      } else if (item.type !== activeCategory) {
        return false;
      }
    }
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });
}
