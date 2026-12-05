import type { PaginationMeta } from "@/components/ui/pagination";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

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
  deadline?: string;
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
