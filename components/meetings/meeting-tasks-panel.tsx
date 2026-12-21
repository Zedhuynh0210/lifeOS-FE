"use client";

import {
  AlertCircle,
  ClipboardList,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";
import DeleteMeetingTaskModal from "@/components/meetings/delete-meeting-task-modal";
import MeetingTaskCard from "@/components/meetings/meeting-task-card";
import MeetingTaskFormModal from "@/components/meetings/meeting-task-form-modal";
import MeetingTasksSummaryCard from "@/components/meetings/meeting-tasks-summary";
import AiAnalyzeButton from "@/components/tasks/ai-analyze-button";
import type { UseMeetingTasksReturn } from "@/hooks/meetings/use-meeting-tasks";
import type { MeetingParticipant } from "@/types/meeting";
import type { TaskStatus } from "@/types/task";

const STATUS_FILTER_OPTIONS: Array<{ value: TaskStatus | ""; label: string }> = [
  { value: "", label: "All Status" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

interface MeetingTasksPanelProps {
  participants: MeetingParticipant[];
  currentUserId?: string;
  isHost: boolean;
  tasksState: UseMeetingTasksReturn;
}

export default function MeetingTasksPanel({
  participants,
  currentUserId,
  isHost,
  tasksState,
}: MeetingTasksPanelProps) {
  const {
    tasks,
    summary,
    canUseAiTaskAnalysis,
    analyzingTaskId,
    isAnalyzingAll,
    assigneeFilter,
    setAssigneeFilter,
    statusFilter,
    setStatusFilter,
    hasActiveFilters,
    clearFilters,
    isLoading,
    isFetching,
    isError,
    errorMessage,
    refetch,
    isFormOpen,
    editingTask,
    isSubmitting,
    openCreateModal,
    openEditModal,
    closeFormModal,
    handleCreateTask,
    handleUpdateTask,
    deletingTask,
    isDeleting,
    requestDeleteTask,
    closeDeleteModal,
    handleConfirmDelete,
    handleAnalyzeTask,
    handleAnalyzeAllTasks,
  } = tasksState;

  const eligibleTasks = isHost
    ? tasks
    : tasks.filter((t) => currentUserId && t.assigneeId === currentUserId);
  const hasUnanalyzedEligible = eligibleTasks.some((t) => !t.aiAnalysis);
  const canBulkAnalyze = eligibleTasks.length > 0;

  return (
    <div className="space-y-5">
      <MeetingTasksSummaryCard summary={summary} />

      {/* Filter & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-zinc-900/75 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            aria-label="Filter by assignee"
            className="h-9 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
          >
            <option value="">All Members</option>
            {participants.map((p) => (
              <option key={p.userId} value={p.userId}>
                {p.user.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 overflow-x-auto">
            {STATUS_FILTER_OPTIONS.map((opt) => {
              const active = statusFilter === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                    active
                      ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-1 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {canBulkAnalyze && (
            <AiAnalyzeButton
              canUseAi={canUseAiTaskAnalysis}
              hasAnalysis={!hasUnanalyzedEligible}
              isLoading={isAnalyzingAll}
              disabled={Boolean(analyzingTaskId)}
              size="md"
              label={
                isAnalyzingAll
                  ? "AI is analyzing..."
                  : hasUnanalyzedEligible
                    ? "AI Analyze All"
                    : "Re-analyze All"
              }
              onClick={() => void handleAnalyzeAllTasks(!hasUnanalyzedEligible)}
            />
          )}

          <button
            type="button"
            disabled={isFetching}
            onClick={refetch}
            className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          {isHost && (
            <button
              type="button"
              onClick={openCreateModal}
              className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Assign Task</span>
            </button>
          )}
        </div>
      </div>

      {/* Task List States */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500">
          <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
          <p className="text-xs font-semibold">Loading meeting tasks...</p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/25 bg-white dark:bg-zinc-900/75 p-6 text-center flex flex-col items-center gap-2">
          <AlertCircle className="h-6 w-6 text-rose-500" />
          <p className="text-xs font-bold text-zinc-900 dark:text-white">
            Could not load meeting tasks
          </p>
          <p className="text-xs text-zinc-500">{errorMessage}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-1 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/40 p-10 text-center flex flex-col items-center gap-2.5">
          <div className="h-11 w-11 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <ClipboardList className="h-5 w-5" />
          </div>
          <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
            {hasActiveFilters
              ? "No tasks match your filters"
              : "No tasks assigned in this meeting yet"}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm">
            {isHost
              ? "Assign action items to participants — they will appear automatically in each member's Kanban board and Calendar."
              : "Tasks assigned by the meeting host will show up here."}
          </p>
          {isHost && !hasActiveFilters && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-1 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Assign First Task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {tasks.map((task) => (
            <MeetingTaskCard
              key={task.id}
              task={task}
              participants={participants}
              isHost={isHost}
              canAnalyzeThisTask={
                isHost || Boolean(currentUserId && task.assigneeId === currentUserId)
              }
              canUseAiTaskAnalysis={canUseAiTaskAnalysis}
              isAnalyzing={analyzingTaskId === task.id}
              isAiBusy={Boolean(analyzingTaskId) || isAnalyzingAll}
              onEdit={openEditModal}
              onDelete={requestDeleteTask}
              onAiAnalyze={(item) => void handleAnalyzeTask(item)}
            />
          ))}
        </div>
      )}

      <MeetingTaskFormModal
        open={isFormOpen}
        editingTask={editingTask}
        participants={participants}
        isSubmitting={isSubmitting}
        onClose={closeFormModal}
        onCreate={handleCreateTask}
        onUpdate={handleUpdateTask}
      />

      <DeleteMeetingTaskModal
        task={deletingTask}
        isDeleting={isDeleting}
        onClose={closeDeleteModal}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
