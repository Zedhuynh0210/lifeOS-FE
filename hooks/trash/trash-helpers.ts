import type {
  CalendarExpenseItem,
  CalendarHabitItem,
  CalendarNoteItem,
} from "@/types/calendar";
import { formatPaymentMethodLabel } from "@/types/expense";
import type { NotificationItem } from "@/types/notification";
import type { KanbanTask } from "@/types/task";
import type { TrashCategory, TrashItem } from "@/types/trash";

function formatExpenseAmount(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.abs(value));
}

export function buildTrashItems(
  deletedTasks: KanbanTask[],
  deletedNotifications: NotificationItem[],
  deletedNotes: CalendarNoteItem[],
  deletedHabits: CalendarHabitItem[],
  deletedExpenses: CalendarExpenseItem[]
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

  const expenseItems: TrashItem[] = deletedExpenses.map((exp) => {
    const sign = exp.type === "INCOME" ? "+" : "-";
    const amountLabel = `${sign}${formatExpenseAmount(exp.amount)}`;
    const subtitleParts = [
      exp.category?.name,
      formatPaymentMethodLabel(exp.paymentMethod),
    ].filter(Boolean);
    const titleSuffix = exp.note?.trim() || exp.category?.name;
    const tags = [exp.type, ...(exp.category?.name ? [exp.category.name] : [])];

    return {
      id: exp.id,
      type: "expense",
      title: titleSuffix ? `${amountLabel} · ${titleSuffix}` : amountLabel,
      description: subtitleParts.length > 0 ? subtitleParts.join(" · ") : undefined,
      status: "DELETED",
      deletedAt: exp.deletedAt ?? exp.transactionDate ?? exp.createdAt,
      color: exp.category?.color,
      tags,
    };
  });

  return [
    ...taskItems,
    ...notifItems,
    ...noteItems,
    ...habitItems,
    ...expenseItems,
  ].sort((a, b) => {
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
