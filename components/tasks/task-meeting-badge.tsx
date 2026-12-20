"use client";

import Link from "next/link";
import { Video } from "lucide-react";
import type { KanbanTask } from "@/types/task";

interface TaskMeetingBadgeProps {
  task: KanbanTask;
  compact?: boolean;
}

export default function TaskMeetingBadge({
  task,
  compact = false,
}: TaskMeetingBadgeProps) {
  if (!task.meeting) return null;

  const assignedLabel = task.assignedBy?.name
    ? ` · Assigned by ${task.assignedBy.name}`
    : "";

  return (
    <Link
      href={`/meetings/${task.meeting.id}`}
      onClick={(e) => e.stopPropagation()}
      title={`Meeting: ${task.meeting.title}${assignedLabel}`}
      className={`inline-flex items-center gap-1.5 rounded-md border border-indigo-500/25 bg-indigo-500/10 hover:bg-indigo-500/18 text-indigo-700 dark:text-indigo-300 font-semibold transition-colors max-w-full ${
        compact ? "px-2 py-0.5 text-[10px]" : "mt-2 px-2 py-1 text-[10px]"
      }`}
    >
      <Video className="h-3 w-3 shrink-0 text-indigo-500 dark:text-indigo-400" />
      <span className="truncate">
        Meeting: {task.meeting.title}
        {assignedLabel}
      </span>
    </Link>
  );
}
