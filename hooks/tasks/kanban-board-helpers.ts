import { formatVnDateKeyToDisplay } from "@/lib/date";
import type { GlobalTaskScopeMode } from "@/store/calendar-date-store";
import type {
  GetTasksParams,
  KanbanTask,
  TaskPriority,
  TaskSourceFilter,
} from "@/types/task";

export type PriorityFilterValue = TaskPriority | "all";
export type TasksViewMode = "board" | "list";
export type TaskScopeMode = GlobalTaskScopeMode;

export const DAILY_LIMIT = 100;
export const ALL_TASKS_LIMIT = 50;

function formatUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getWeekRangeFromKey(dateKey: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const current = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = current.getUTCDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(current);
  monday.setUTCDate(current.getUTCDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  return {
    startDate: formatUtcDateKey(monday),
    endDate: formatUtcDateKey(sunday),
  };
}

export function buildKanbanQueryParams(
  scopeMode: GlobalTaskScopeMode,
  selectedDate: string,
  weekRange: { startDate: string; endDate: string },
  page: number,
  source: TaskSourceFilter = "all"
): GetTasksParams {
  if (scopeMode === "date") {
    return { date: selectedDate, source, page: 1, limit: DAILY_LIMIT };
  }
  if (scopeMode === "noDeadline") {
    return { noDeadline: true, source, page: 1, limit: DAILY_LIMIT };
  }
  if (scopeMode === "week") {
    return {
      startDate: weekRange.startDate,
      endDate: weekRange.endDate,
      source,
      page: 1,
      limit: DAILY_LIMIT,
    };
  }
  return { source, page, limit: ALL_TASKS_LIMIT };
}

export function formatActiveScopeLabel(
  scopeMode: GlobalTaskScopeMode,
  selectedDate: string,
  todayKey: string,
  weekRange: { startDate: string; endDate: string }
): string {
  if (scopeMode === "date") {
    const display = formatVnDateKeyToDisplay(selectedDate);
    return selectedDate === todayKey ? `Today • ${display}` : display;
  }
  if (scopeMode === "noDeadline") return "Unscheduled (No Date)";
  if (scopeMode === "week") {
    return `Week (${formatVnDateKeyToDisplay(weekRange.startDate)} – ${formatVnDateKeyToDisplay(weekRange.endDate)})`;
  }
  return "All Tasks";
}

export function extractAvailableTaskTags(tasks: KanbanTask[]): string[] {
  const tagSet = new Set<string>();
  tasks.forEach((task) => task.tags.forEach((tag) => tagSet.add(tag)));
  return Array.from(tagSet).sort();
}

export function filterKanbanTasks(
  tasks: KanbanTask[],
  searchQuery: string,
  priorityFilter: PriorityFilterValue,
  tagFilter: string
): KanbanTask[] {
  const q = searchQuery.trim().toLowerCase();
  return tasks.filter((task) => {
    if (priorityFilter !== "all" && task.priority !== priorityFilter) {
      return false;
    }
    if (tagFilter !== "all" && !task.tags.includes(tagFilter)) return false;
    if (!q) return true;
    return (
      task.title.toLowerCase().includes(q) ||
      (task.description || "").toLowerCase().includes(q) ||
      task.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}
