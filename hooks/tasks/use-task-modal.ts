"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { toVnDateInputValue } from "@/lib/date";
import { useAiTaskAccess } from "@/hooks/use-ai-task-access";
import { useAnalyzePersonalTaskMutation } from "@/hooks/queries/use-ai-task-analysis-query";
import type {
  KanbanTask,
  TaskPriority,
  TaskStatus,
  TaskSubtask,
} from "@/types/task";

export interface UseTaskModalParams {
  initialStatus?: TaskStatus;
  initialDeadline?: string;
  minDeadline?: string;
  task: KanbanTask | null;
  isSubmitting?: boolean;
  isAddingSubtask?: boolean;
  onClose: () => void;
  onSave: (
    payload: Omit<KanbanTask, "id" | "createdAt">,
    existingId?: string
  ) => Promise<void> | void;
  onAddSubtask?: (
    taskId: string,
    title: string
  ) => Promise<TaskSubtask[] | TaskSubtask | null>;
  onUpdateSubtask?: (
    taskId: string,
    subtaskId: string,
    payload: { title: string; done: boolean }
  ) => Promise<TaskSubtask[] | TaskSubtask | null>;
  onDeleteSubtask?: (
    taskId: string,
    subtaskId: string
  ) => Promise<TaskSubtask[] | null>;
}

export function useTaskModal({
  initialStatus = "TODO",
  initialDeadline = "",
  minDeadline,
  task,
  isSubmitting = false,
  isAddingSubtask = false,
  onClose,
  onSave,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
}: UseTaskModalParams) {
  const [title, setTitle] = useState(() => task?.title ?? "");
  const [description, setDescription] = useState(() => task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(
    () => task?.status ?? initialStatus
  );
  const [priority, setPriority] = useState<TaskPriority>(
    () => task?.priority ?? "medium"
  );
  const [tags, setTags] = useState<string[]>(() => task?.tags ?? []);
  const [newTag, setNewTag] = useState("");
  const [deadline, setDeadline] = useState(
    () => toVnDateInputValue(task?.deadline) || initialDeadline
  );
  const [subtasks, setSubtasks] = useState<TaskSubtask[]>(
    () => task?.subtasks ?? []
  );
  const [newSubtask, setNewSubtask] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState(() => task?.aiAnalysis ?? null);
  const [error, setError] = useState("");
  const { canUseAiTaskAnalysis, ensureAiTaskAccess } = useAiTaskAccess(
    Boolean(task)
  );
  const analyzeTaskMutation = useAnalyzePersonalTaskMutation();

  const handleAnalyzeTask = async () => {
    if (!task || analyzeTaskMutation.isPending) return;
    if (!ensureAiTaskAccess()) return;
    setError("");
    try {
      const res = await analyzeTaskMutation.mutateAsync({
        taskId: task.id,
        payload: {
          applyToTask: true,
          replaceSubtasks: true,
          language: "vi",
        },
      });
      if (res.task) {
        if (res.task.description !== undefined) {
          setDescription(res.task.description);
        }
        if (res.task.priority) setPriority(res.task.priority);
        if (res.task.subtasks.length > 0) setSubtasks(res.task.subtasks);
      }
      if (res.aiAnalysis ?? res.task?.aiAnalysis) {
        setAiAnalysis(res.aiAnalysis ?? res.task?.aiAnalysis ?? null);
      }
      toast.success("AI analysis applied to task");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "AI task analysis failed"));
    }
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSubmitting, onClose]);

  const handleAddTag = (raw?: string) => {
    const value = (raw ?? newTag).trim();
    if (!value) return;
    if (!tags.includes(value)) {
      setTags((prev) => [...prev, value]);
    }
    if (!raw) setNewTag("");
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddSubtask = async () => {
    const trimmed = newSubtask.trim();
    if (!trimmed || isAddingSubtask) return;

    if (task && onAddSubtask) {
      try {
        const result = await onAddSubtask(task.id, trimmed);
        if (Array.isArray(result)) {
          setSubtasks(result);
        } else if (result) {
          setSubtasks((prev) =>
            prev.some((s) => s.id === result.id) ? prev : [...prev, result]
          );
        } else {
          setSubtasks((prev) => [
            ...prev,
            {
              id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title: trimmed,
              done: false,
            },
          ]);
        }
        setNewSubtask("");
      } catch {
        // Error toast already shown by handler
      }
      return;
    }

    setSubtasks((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        done: false,
      },
    ]);
    setNewSubtask("");
  };

  const applySubtaskUpdate = async (
    subtask: TaskSubtask,
    next: { title: string; done: boolean }
  ) => {
    const previous = subtasks;
    setSubtasks((prev) =>
      prev.map((s) =>
        s.id === subtask.id ? { ...s, title: next.title, done: next.done } : s
      )
    );

    if (task && onUpdateSubtask) {
      try {
        const result = await onUpdateSubtask(task.id, subtask.id, next);
        if (Array.isArray(result)) {
          setSubtasks(result);
        } else if (result) {
          setSubtasks((prev) =>
            prev.map((s) => (s.id === result.id ? result : s))
          );
        }
      } catch (err) {
        setSubtasks(previous);
        throw err;
      }
    }
  };

  const toggleSubtask = (subtask: TaskSubtask) => {
    applySubtaskUpdate(subtask, {
      title: subtask.title,
      done: !subtask.done,
    }).catch(() => {});
  };

  const renameSubtask = async (subtask: TaskSubtask, nextTitle: string) => {
    await applySubtaskUpdate(subtask, {
      title: nextTitle,
      done: subtask.done,
    });
  };

  const removeSubtask = async (id: string) => {
    const previous = subtasks;
    setSubtasks((prev) => prev.filter((s) => s.id !== id));

    if (task && onDeleteSubtask) {
      try {
        const updatedList = await onDeleteSubtask(task.id, id);
        if (Array.isArray(updatedList)) {
          setSubtasks(updatedList);
        }
      } catch {
        setSubtasks(previous);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }
    const isDeadlineChanged = deadline !== toVnDateInputValue(task?.deadline);
    if (isDeadlineChanged && minDeadline && deadline && deadline < minDeadline) {
      setError("Deadline cannot be in the past.");
      return;
    }

    setError("");
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim() || undefined,
          status,
          priority,
          tags,
          deadline: deadline || undefined,
          subtasks,
        },
        task?.id
      );
      onClose();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save task."));
    }
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    status,
    setStatus,
    priority,
    setPriority,
    tags,
    newTag,
    setNewTag,
    deadline,
    setDeadline,
    subtasks,
    newSubtask,
    setNewSubtask,
    error,
    setError,
    handleAddTag,
    removeTag,
    handleAddSubtask,
    toggleSubtask,
    renameSubtask,
    removeSubtask,
    handleSubmit,
    aiAnalysis,
    canUseAiTaskAnalysis,
    isAnalyzing: analyzeTaskMutation.isPending,
    handleAnalyzeTask,
  };
}
