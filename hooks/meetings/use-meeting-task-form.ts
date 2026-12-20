"use client";

import { useState } from "react";
import { toVnDateInputValue, toVnIsoDeadline } from "@/lib/date";
import { toApiTaskPriority } from "@/services/task";
import type { MeetingParticipant } from "@/types/meeting";
import type {
  CreateMeetingTaskPayload,
  MeetingTaskItem,
  UpdateMeetingTaskPayload,
} from "@/types/meeting-task";
import type { TaskPriority } from "@/types/task";

export interface DraftMeetingSubtask {
  localId: string;
  title: string;
  isCompleted: boolean;
}

interface UseMeetingTaskFormOptions {
  open: boolean;
  editingTask: MeetingTaskItem | null;
  participants: MeetingParticipant[];
  isSubmitting: boolean;
  onCreate: (payload: CreateMeetingTaskPayload) => Promise<void>;
  onUpdate: (
    taskId: string,
    payload: UpdateMeetingTaskPayload
  ) => Promise<void>;
}

function defaultAssignee(
  editingTask: MeetingTaskItem | null,
  participants: MeetingParticipant[]
): string {
  if (editingTask?.assigneeId) return editingTask.assigneeId;
  return participants[0]?.userId ?? "";
}

function mapInitialSubtasks(
  editingTask: MeetingTaskItem | null
): DraftMeetingSubtask[] {
  if (!editingTask) return [];
  return editingTask.subtasks.map((s, idx) => ({
    localId: s.id || `sub-${idx}`,
    title: s.title,
    isCompleted: s.done,
  }));
}

export function useMeetingTaskForm({
  open,
  editingTask,
  participants,
  isSubmitting,
  onCreate,
  onUpdate,
}: UseMeetingTaskFormOptions) {
  const isEditing = Boolean(editingTask);
  const resetKey = open
    ? `${editingTask?.id ?? "new"}:${participants[0]?.userId ?? ""}`
    : "closed";

  const [prevKey, setPrevKey] = useState(resetKey);
  const [assigneeId, setAssigneeId] = useState(() =>
    defaultAssignee(editingTask, participants)
  );
  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [rawRequirement, setRawRequirement] = useState(
    editingTask?.rawRequirement ?? ""
  );
  const [description, setDescription] = useState(
    editingTask?.description ?? ""
  );
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? "medium"
  );
  const [deadline, setDeadline] = useState(
    editingTask?.deadline ? toVnDateInputValue(editingTask.deadline) : ""
  );
  const [subtasks, setSubtasks] = useState<DraftMeetingSubtask[]>(() =>
    mapInitialSubtasks(editingTask)
  );
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [error, setError] = useState("");

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    if (open) {
      setAssigneeId(defaultAssignee(editingTask, participants));
      setTitle(editingTask?.title ?? "");
      setRawRequirement(editingTask?.rawRequirement ?? "");
      setDescription(editingTask?.description ?? "");
      setPriority(editingTask?.priority ?? "medium");
      setDeadline(
        editingTask?.deadline ? toVnDateInputValue(editingTask.deadline) : ""
      );
      setSubtasks(mapInitialSubtasks(editingTask));
      setNewSubtaskTitle("");
      setError("");
    }
  }

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      {
        localId: `draft-${Date.now()}-${prev.length}`,
        title: trimmed,
        isCompleted: false,
      },
    ]);
    setNewSubtaskTitle("");
  };

  const handleToggleSubtask = (localId: string) => {
    setSubtasks((prev) =>
      prev.map((s) =>
        s.localId === localId ? { ...s, isCompleted: !s.isCompleted } : s
      )
    );
  };

  const handleRemoveSubtask = (localId: string) => {
    setSubtasks((prev) => prev.filter((s) => s.localId !== localId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Please enter a task title.");
      return;
    }
    if (!assigneeId) {
      setError("Please choose an assignee from meeting participants.");
      return;
    }
    setError("");

    const pendingSubtask = newSubtaskTitle.trim();
    const finalSubtasks = [
      ...subtasks.map((s) => ({ title: s.title, isCompleted: s.isCompleted })),
      ...(pendingSubtask
        ? [{ title: pendingSubtask, isCompleted: false }]
        : []),
    ];

    const isoDeadline = deadline ? toVnIsoDeadline(deadline) ?? null : null;

    const payload: CreateMeetingTaskPayload = {
      assigneeId,
      title: trimmedTitle,
      rawRequirement: rawRequirement.trim(),
      description: description.trim(),
      priority: toApiTaskPriority(priority),
      deadline: isoDeadline,
      subtasks: finalSubtasks,
    };

    try {
      if (editingTask) {
        await onUpdate(editingTask.id, payload);
      } else {
        await onCreate(payload);
      }
    } catch {
      // Error toast is already handled by caller hook
    }
  };

  return {
    isEditing,
    assigneeId,
    setAssigneeId,
    title,
    setTitle,
    rawRequirement,
    setRawRequirement,
    description,
    setDescription,
    priority,
    setPriority,
    deadline,
    setDeadline,
    subtasks,
    newSubtaskTitle,
    setNewSubtaskTitle,
    handleAddSubtask,
    handleToggleSubtask,
    handleRemoveSubtask,
    error,
    handleSubmit,
  };
}
