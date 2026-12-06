"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, Loader2, ChevronDown } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import KanbanCard from "@/components/tasks/kanban-card";
import type { KanbanColumnConfig, KanbanTask, TaskStatus, TaskSubtask } from "@/types/task";

const COLUMN_PAGE_SIZE = 5;

interface KanbanColumnProps {
  column: KanbanColumnConfig;
  tasks: KanbanTask[];
  isDropTarget: boolean;
  draggingTaskId: string | null;
  isQuickAddOpen: boolean;
  quickAddTitle: string;
  isSubmitting: boolean;
  onQuickAddTitleChange: (title: string) => void;
  onOpenQuickAdd: () => void;
  onCancelQuickAdd: () => void;
  onQuickAddSubmit: () => void;
  onOpenCreateModal: () => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  onEditTask: (task: KanbanTask) => void;
  onMoveStatus: (taskId: string, status: TaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtask: TaskSubtask) => void;
}

export default function KanbanColumn({
  column,
  tasks,
  isDropTarget,
  draggingTaskId,
  isQuickAddOpen,
  quickAddTitle,
  isSubmitting,
  onQuickAddTitleChange,
  onOpenQuickAdd,
  onCancelQuickAdd,
  onQuickAddSubmit,
  onOpenCreateModal,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragStart,
  onDragEnd,
  onEditTask,
  onMoveStatus,
  onDeleteTask,
  onToggleSubtask,
}: KanbanColumnProps) {
  const [visibleCount, setVisibleCount] = useState(COLUMN_PAGE_SIZE);

  const isScrollable = tasks.length > COLUMN_PAGE_SIZE;
  const displayedCount = isScrollable
    ? Math.min(Math.max(COLUMN_PAGE_SIZE, visibleCount), tasks.length)
    : tasks.length;
  const visibleTasks = tasks.slice(0, displayedCount);
  const remainingCount = tasks.length - visibleTasks.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) =>
      Math.min(Math.max(COLUMN_PAGE_SIZE, prev) + COLUMN_PAGE_SIZE, tasks.length)
    );
  };

  const handleCardsScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (remainingCount <= 0) return;
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 48) {
      handleLoadMore();
    }
  };

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex flex-col rounded-2xl border p-3 transition-all duration-200 min-h-[460px] ${
        isDropTarget
          ? "border-indigo-500/70 bg-indigo-50/50 dark:bg-indigo-500/[0.08] ring-2 ring-indigo-500/25"
          : "border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/60 dark:bg-zinc-900/45"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-1 pb-3 mb-2 border-b border-zinc-200/70 dark:border-zinc-800/70">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            {column.title}
          </h2>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${column.badgeColor}`}
          >
            {tasks.length}
          </span>
        </div>

        <Tooltip content={`Add to ${column.title}`}>
          <button
            type="button"
            onClick={onOpenCreateModal}
            aria-label={`Add task to ${column.title}`}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </Tooltip>
      </div>

      {/* Cards Stack (scroll pagination when > 5 tasks) */}
      <div
        onScroll={handleCardsScroll}
        className={`flex flex-col gap-2.5 flex-1 ${
          isScrollable
            ? "max-h-[620px] overflow-y-auto pr-1 scroll-smooth"
            : ""
        }`}
      >
        <AnimatePresence mode="popLayout">
          {visibleTasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              isDragging={draggingTaskId === task.id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onEdit={onEditTask}
              onMoveStatus={onMoveStatus}
              onDelete={onDeleteTask}
              onToggleSubtask={onToggleSubtask}
            />
          ))}
        </AnimatePresence>

        {isScrollable && remainingCount > 0 && (
          <button
            type="button"
            onClick={handleLoadMore}
            className="w-full py-2 px-3 rounded-xl border border-dashed border-zinc-300/90 dark:border-zinc-700/80 bg-white/70 dark:bg-zinc-900/60 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            <span>
              Scroll or click to load more ({visibleTasks.length}/{tasks.length})
            </span>
          </button>
        )}

        {isScrollable && remainingCount === 0 && (
          <p className="text-center text-[10px] font-medium text-zinc-400 dark:text-zinc-500 py-1 shrink-0">
            Showing all {tasks.length} tasks
          </p>
        )}

        {tasks.length === 0 && (
          <div
            className={`flex-1 min-h-[120px] rounded-xl border border-dashed flex flex-col items-center justify-center text-center p-4 transition-colors ${
              isDropTarget
                ? "border-indigo-400 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400"
                : "border-zinc-300/80 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500"
            }`}
          >
            <p className="text-xs font-semibold">
              {isDropTarget ? "Drop task here" : "No tasks"}
            </p>
            <p className="text-[11px] opacity-80 mt-0.5">
              {isDropTarget
                ? `Move into ${column.title}`
                : "Drag a card here or add one below"}
            </p>
          </div>
        )}
      </div>

      {/* Inline Quick Add */}
      <div className="mt-3 pt-2">
        {isQuickAddOpen ? (
          <div className="flex flex-col gap-2 p-2 rounded-xl bg-white dark:bg-zinc-900 border border-indigo-500/50 shadow-sm">
            <input
              type="text"
              autoFocus
              value={quickAddTitle}
              onChange={(e) => onQuickAddTitleChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onQuickAddSubmit();
                } else if (e.key === "Escape") {
                  onCancelQuickAdd();
                }
              }}
              disabled={isSubmitting}
              placeholder="Task title..."
              className="w-full bg-transparent text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none px-1 py-1 disabled:opacity-50"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onCancelQuickAdd}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onQuickAddSubmit}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  "Add"
                )}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="w-full flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-white/80 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add task</span>
          </button>
        )}
      </div>
    </div>
  );
}
