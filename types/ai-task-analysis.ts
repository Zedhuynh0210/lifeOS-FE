import type { MeetingTaskItem } from "@/types/meeting-task";
import type { KanbanTask } from "@/types/task";

export interface AiAnalyzeTaskPayload {
  applyToTask?: boolean;
  replaceSubtasks?: boolean;
  language?: "vi" | "en";
}

export interface AiAnalyzeAllMeetingTasksPayload extends AiAnalyzeTaskPayload {
  forceReanalyze?: boolean;
}

export interface TaskAiAnalysis {
  summary?: string;
  detailedDescription?: string;
  suggestedPriority?: string;
  estimatedHours?: number | null;
  risksAndTips?: string[];
  model?: string;
  analyzedAt?: string | null;
}

export interface AnalyzeSingleTaskResult {
  task: KanbanTask | null;
  meetingTask: MeetingTaskItem | null;
  aiAnalysis: TaskAiAnalysis | null;
  message?: string;
}

export interface AnalyzeAllMeetingTasksResult {
  total: number;
  analyzedCount: number;
  skippedCount: number;
  failedCount: number;
  tasks: MeetingTaskItem[];
  message?: string;
}
