"use client";

import { Plus, RefreshCw, ListTodo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

interface KanbanHeaderProps {
  activeScopeLabel: string;
  isFetching: boolean;
  doneCount: number;
  totalCount: number;
  completionRate: number;
  onRefetch: () => void;
  onCreateTask: () => void;
}

export default function KanbanHeader({
  activeScopeLabel,
  isFetching,
  doneCount,
  totalCount,
  completionRate,
  onRefetch,
  onCreateTask,
}: KanbanHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <ListTodo className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Tasks Board
          </h1>
          <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            {activeScopeLabel}
          </span>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Chọn ngày trên lịch để quản lý công việc theo bảng Kanban — kéo thả để cập nhật trạng thái nhanh.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Completed
            </span>
            <span className="text-xs font-bold text-zinc-900 dark:text-white">
              {doneCount}/{totalCount} ({completionRate}%)
            </span>
          </div>
          <div className="w-20 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <Tooltip content="Refresh tasks">
          <button
            type="button"
            onClick={onRefetch}
            disabled={isFetching}
            aria-label="Refresh tasks"
            className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>
        </Tooltip>

        <Button
          type="button"
          onClick={onCreateTask}
          className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </Button>
      </div>
    </div>
  );
}
