import type { TaskAiAnalysis } from "@/types/ai-task-analysis";
import type { SocialUserSummary } from "@/types/social";
import type {
  ApiTaskPriority,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
} from "@/types/task";

export interface MeetingTasksSummary {
  total: number;
  todo: number;
  inProgress: number;
  inReview: number;
  done: number;
  completionRate: number;
}

export interface MeetingTaskItem {
  id: string;
  meetingId: string;
  title: string;
  rawRequirement: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  assigneeId: string;
  assignee?: SocialUserSummary;
  assignedBy?: SocialUserSummary;
  subtasks: TaskSubtask[];
  aiAnalysis?: TaskAiAnalysis | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface MeetingTasksResult {
  summary: MeetingTasksSummary;
  tasks: MeetingTaskItem[];
}

export interface GetMeetingTasksParams {
  assigneeId?: string;
  status?: TaskStatus | "";
}

export interface MeetingTaskSubtaskInput {
  title: string;
  isCompleted?: boolean;
}

export interface CreateMeetingTaskPayload {
  assigneeId: string;
  title: string;
  rawRequirement?: string;
  description?: string;
  priority?: ApiTaskPriority;
  deadline?: string | null;
  subtasks?: MeetingTaskSubtaskInput[];
}

export type UpdateMeetingTaskPayload = Partial<CreateMeetingTaskPayload>;
