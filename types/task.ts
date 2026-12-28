import type { PaginationMeta } from "@/components/ui/pagination";
import type { TaskAiAnalysis } from "@/types/ai-task-analysis";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type TaskSourceFilter = "all" | "personal" | "meeting";

export interface TaskMeetingRef {
  id: string;
  title: string;
}

export interface TaskAssignedByRef {
  id: string;
  name: string;
  avatar?: string;
}

export type ApiTaskStatus = TaskStatus;

export type ApiTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT" | string;

export interface ApiSubtask {
  _id: string;
  title: string;
  isCompleted: boolean;
}

export interface ApiTask {
  _id: string;
  title: string;
  description?: string;
  priority: ApiTaskPriority;
  status: ApiTaskStatus;
  deletedAt?: string | null;
  deadline?: string | null;
  tags?: string[];
  subtasks?: ApiSubtask[];
  userId?: string;
  meetingId?: string | { _id?: string; id?: string; title?: string } | null;
  assignedBy?:
    | string
    | { _id?: string; id?: string; name?: string; avatar?: string }
    | null;
  rawRequirement?: string;
  aiAnalysis?: TaskAiAnalysis | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface GetTasksResponse {
  success: boolean;
  data: ApiTask[];
  pagination?: PaginationMeta;
  message?: string;
}

export interface PaginatedTasksResult {
  items: KanbanTask[];
  pagination: PaginationMeta;
}

export interface GetTasksParams {
  page?: number;
  limit?: number;
  date?: string;
  noDeadline?: boolean;
  startDate?: string;
  endDate?: string;
  source?: TaskSourceFilter;
  dateField?: "createdAt" | "deadline";
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority: ApiTaskPriority;
  deadline?: string;
  tags?: string[];
}

export interface CreateTaskResponse {
  success: boolean;
  data?: ApiTask;
  message?: string;
}

export interface UpdateTaskPayload {
  title: string;
  description?: string;
  priority: ApiTaskPriority;
  /** Omit to keep the current deadline, null to remove it. */
  deadline?: string | null;
  tags?: string[];
}

export interface UpdateTaskResponse {
  success: boolean;
  data?: ApiTask;
  message?: string;
}

export interface UpdateTaskStatusPayload {
  status: ApiTaskStatus;
}

export interface UpdateTaskStatusResponse {
  success: boolean;
  data?: ApiTask;
  message?: string;
}

export interface DeleteTaskResponse {
  success?: boolean;
  data?: ApiTask;
  message?: string;
}

export interface RestoreTaskResponse {
  success?: boolean;
  data?: ApiTask;
  message?: string;
}

export interface CreateSubtaskPayload {
  title: string;
  isCompleted?: boolean;
}

export interface CreateSubtaskResponse {
  success?: boolean;
  data?: ApiTask | ApiSubtask;
  subtask?: ApiSubtask;
  message?: string;
}

export interface AddSubtaskResult {
  updatedTask?: KanbanTask;
  createdSubtask?: TaskSubtask;
}

export interface UpdateSubtaskPayload {
  title: string;
  isCompleted: boolean;
}

export interface UpdateSubtaskResponse {
  success?: boolean;
  data?: ApiTask | ApiSubtask;
  subtask?: ApiSubtask;
  message?: string;
}

export interface UpdateSubtaskResult {
  updatedTask?: KanbanTask;
  updatedSubtask?: TaskSubtask;
}

export interface DeleteSubtaskResponse {
  success?: boolean;
  data?: ApiTask;
  message?: string;
}

export interface TaskSubtask {
  id: string;
  title: string;
  done: boolean;
}

export interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  deadline?: string; // ISO string or YYYY-MM-DD
  subtasks: TaskSubtask[];
  userId?: string;
  meeting?: TaskMeetingRef | null;
  assignedBy?: TaskAssignedByRef | null;
  rawRequirement?: string;
  aiAnalysis?: TaskAiAnalysis | null;
  completedAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface KanbanColumnConfig {
  id: TaskStatus;
  title: string;
  dotColor: string;
  badgeColor: string;
  accentBorder: string;
}

export interface TaskAnalytics {
  totalTasks: number;
  todoCount: number;
  inProgressCount: number;
  inReviewCount: number;
  completedCount: number;
  completionRate: number;
  completionRateDisplay: string;
}

export interface TaskAnalyticsResponse {
  success?: boolean;
  data?: Partial<TaskAnalytics>;
  message?: string;
}

export interface DashboardTaskStatusCounts {
  todo: number;
  inProgress: number;
  inReview: number;
  completed: number;
  overdue: number;
}

export interface DashboardTaskPriorityCounts {
  urgent?: number;
  high: number;
  medium: number;
  low: number;
}

export interface ApiDashboardUpcomingTask {
  id?: string;
  _id?: string;
  title: string;
  priority?: ApiTaskPriority;
  status?: ApiTaskStatus | string;
  deadline?: string | null;
}

export interface DashboardUpcomingTask {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline?: string | null;
}

export interface ApiDashboardRecentTask {
  id?: string;
  _id?: string;
  title: string;
  priority?: ApiTaskPriority;
  status?: ApiTaskStatus | string;
  updatedAt?: string;
}

export interface DashboardRecentTask {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  updatedAt?: string;
}

export interface WeeklyCompletionPoint {
  date: string;
  dayName: string;
  completedCount: number;
}

export interface ApiTaskDashboardData {
  totalTasksCount?: number;
  completionRate?: number;
  statusCounts?: Partial<DashboardTaskStatusCounts>;
  priorityCounts?: Partial<DashboardTaskPriorityCounts>;
  upcomingTasks?: ApiDashboardUpcomingTask[];
  recentTasks?: ApiDashboardRecentTask[];
  weeklyCompletions?: WeeklyCompletionPoint[];
}

export interface TaskDashboardData {
  totalTasksCount: number;
  completionRate: number;
  statusCounts: DashboardTaskStatusCounts;
  priorityCounts: DashboardTaskPriorityCounts;
  upcomingTasks: DashboardUpcomingTask[];
  recentTasks: DashboardRecentTask[];
  weeklyCompletions: WeeklyCompletionPoint[];
}

export interface TaskDashboardResponse {
  success?: boolean;
  data?: ApiTaskDashboardData;
  message?: string;
}
