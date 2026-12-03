"use client";

import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  Plus,
  Search,
  X,
  Columns3,
  List,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  ListTodo,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import KanbanCard, { formatDeadlineBadge } from "@/components/tasks/kanban-card";
import TaskModal from "@/components/tasks/task-modal";
import { KANBAN_COLUMNS, PRIORITY_CONFIG } from "@/components/tasks/kanban-data";
import { toApiTaskPriority, toIsoDeadline } from "@/services/task";
import {
  KANBAN_TASKS_QUERY_KEY,
  useCreateTaskMutation,
  useKanbanTasksQuery,
} from "@/hooks/queries/use-kanban-tasks-query";
import { KanbanTask, TaskPriority, TaskStatus } from "@/types/task";

export default function KanbanBoard() {
  const queryClient = useQueryClient();
  const {
    data: tasks = [],
    isLoading,
    isFetching,
    fetchStatus,
    isError,
    error,
    refetch,
  } = useKanbanTasksQuery();
  const createTaskMutation = useCreateTaskMutation();

  // Filters & view state
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  // Drag & Drop states
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  // Inline quick add per column
  const [quickAddCol, setQuickAddCol] = useState<TaskStatus | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState("");

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<KanbanTask | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<TaskStatus>("todo");

  // Dynamically extract unique tags from fetched tasks
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    tasks.forEach((task) => task.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (tagFilter !== "all" && !task.tags.includes(tagFilter)) return false;
      if (q) {
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchDesc = (task.description || "").toLowerCase().includes(q);
        const matchTag = task.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchDesc && !matchTag) return false;
      }
      return true;
    });
  }, [tasks, searchQuery, priorityFilter, tagFilter]);

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const completionRate = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const isInitialLoading = isLoading && fetchStatus !== "idle";

  // Helper to update cached list optimistically (will be backed by POST/PUT/DELETE mutations next)
  const updateCachedTasks = (updater: (prev: KanbanTask[]) => KanbanTask[]) => {
    queryClient.setQueryData<KanbanTask[]>(KANBAN_TASKS_QUERY_KEY, (prev = []) =>
      updater(prev)
    );
  };

  // Modal triggers
  const openCreateModal = (status: TaskStatus = "todo") => {
    setEditingTask(null);
    setModalDefaultStatus(status);
    setModalOpen(true);
  };

  const openEditModal = (task: KanbanTask) => {
    setEditingTask(task);
    setModalDefaultStatus(task.status);
    setModalOpen(true);
  };

  // Create via POST /tasks; edit remains local until PUT/PATCH API is added
  const handleSaveTask = async (
    payload: Omit<KanbanTask, "id" | "createdAt">,
    existingId?: string
  ) => {
    if (existingId) {
      updateCachedTasks((prev) =>
        prev.map((t) => (t.id === existingId ? { ...t, ...payload } : t))
      );
      toast.success("Task updated locally");
    } else {
      await createTaskMutation.mutateAsync({
        title: payload.title,
        description: payload.description,
        priority: toApiTaskPriority(payload.priority),
        deadline: toIsoDeadline(payload.deadline),
        tags: payload.tags,
      });
      toast.success("Task created successfully");
    }
  };

  const handleDeleteTask = (taskId: string) => {
    updateCachedTasks((prev) => prev.filter((t) => t.id !== taskId));
    toast.success("Task removed locally");
  };

  const handleMoveStatus = (taskId: string, targetStatus: TaskStatus) => {
    const current = tasks.find((t) => t.id === taskId);
    if (!current || current.status === targetStatus) return;

    const targetColTitle =
      KANBAN_COLUMNS.find((c) => c.id === targetStatus)?.title || targetStatus;

    updateCachedTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t))
    );
    toast.success(`Moved to ${targetColTitle}`);
  };

  const handleQuickAddSubmit = async () => {
    const trimmed = quickAddTitle.trim();
    if (!trimmed) {
      setQuickAddCol(null);
      return;
    }

    try {
      await createTaskMutation.mutateAsync({
        title: trimmed,
        priority: "MEDIUM",
        tags: [],
      });
      setQuickAddTitle("");
      setQuickAddCol(null);
      toast.success("Task created successfully");
    } catch (err: unknown) {
      const msg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (err as any).response?.data?.message;
      toast.error(msg || "Failed to create task");
    }
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverColumn(null);
  };

  const handleColumnDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    colId: TaskStatus
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleColumnDragLeave = (
    e: React.DragEvent<HTMLDivElement>,
    colId: TaskStatus
  ) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      if (dragOverColumn === colId) {
        setDragOverColumn(null);
      }
    }
  };

  const handleColumnDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetStatus: TaskStatus
  ) => {
    e.preventDefault();
    const droppedId = e.dataTransfer.getData("text/plain") || draggingTaskId;
    setDraggingTaskId(null);
    setDragOverColumn(null);

    if (droppedId) {
      handleMoveStatus(droppedId, targetStatus);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" || priorityFilter !== "all" || tagFilter !== "all";

  return (
    <div className="flex flex-col gap-5">
      {/* Workspace Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <ListTodo className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Tasks Board
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span
                className={`w-1.5 h-1.5 rounded-full bg-emerald-500 ${
                  isFetching ? "animate-ping" : ""
                }`}
              />
              {isFetching ? "Syncing..." : "API Connected"}
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Quản lý tiến độ công việc trực quan theo bảng Kanban — kéo thả để cập nhật trạng thái nhanh.
          </p>
        </div>

        {/* Right Header Metrics & Primary CTA */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Progress Pill */}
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
              onClick={() => refetch()}
              disabled={isFetching}
              aria-label="Refresh tasks"
              className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            </button>
          </Tooltip>

          <Button
            type="button"
            onClick={() => openCreateModal("todo")}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </Button>
        </div>
      </div>

      {/* Filter & View Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl bg-white/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks or tags..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Priority Filter Pills */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 overflow-x-auto">
            {(["all", "urgent", "high", "medium", "low"] as const).map((level) => {
              const active = priorityFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-all cursor-pointer shrink-0 ${
                    active
                      ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          {/* Dynamic Tag Select */}
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter by tag"
            className="h-9 px-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
          >
            <option value="all">All Tags</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setPriorityFilter("all");
                setTagFilter("all");
              }}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-1 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800/70 self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("board")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "board"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "list"
                ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {/* API Error State */}
      {isError && (
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-red-600 dark:text-red-400">
                Could not load tasks from server
              </p>
              <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-0.5">
                {error instanceof Error ? error.message : "Please check your connection and try again."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => refetch()}
            variant="outline"
            className="h-9 px-4 rounded-xl border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold cursor-pointer shrink-0"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Loading Skeleton State */}
      {isInitialLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {KANBAN_COLUMNS.map((col) => (
            <div
              key={col.id}
              className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/60 dark:bg-zinc-900/45 p-3 min-h-[420px] flex flex-col gap-3 animate-pulse"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200/70 dark:border-zinc-800/70">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                  <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
                <div className="h-5 w-6 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              </div>
              {[1, 2].map((skeletonCard) => (
                <div
                  key={skeletonCard}
                  className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800/80 p-3.5 space-y-2.5"
                >
                  <div className="flex gap-2">
                    <div className="h-4 w-14 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-4 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                  <div className="h-4 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/70" />
                  <div className="h-3 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800/70" />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : viewMode === "board" ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            const isDropTarget = dragOverColumn === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => handleColumnDragOver(e, col.id)}
                onDragLeave={(e) => handleColumnDragLeave(e, col.id)}
                onDrop={(e) => handleColumnDrop(e, col.id)}
                className={`flex flex-col rounded-2xl border p-3 transition-all duration-200 min-h-[460px] ${
                  isDropTarget
                    ? "border-indigo-500/70 bg-indigo-50/50 dark:bg-indigo-500/[0.08] ring-2 ring-indigo-500/25"
                    : "border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/60 dark:bg-zinc-900/45"
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1 pb-3 mb-2 border-b border-zinc-200/70 dark:border-zinc-800/70">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`} />
                    <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
                      {col.title}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${col.badgeColor}`}
                    >
                      {colTasks.length}
                    </span>
                  </div>

                  <Tooltip content={`Add to ${col.title}`}>
                    <button
                      type="button"
                      onClick={() => openCreateModal(col.id)}
                      aria-label={`Add task to ${col.title}`}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </div>

                {/* Cards Stack */}
                <div className="flex flex-col gap-2.5 flex-1">
                  <AnimatePresence mode="popLayout">
                    {colTasks.map((task) => (
                      <KanbanCard
                        key={task.id}
                        task={task}
                        isDragging={draggingTaskId === task.id}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                        onEdit={openEditModal}
                        onMoveStatus={handleMoveStatus}
                        onDelete={handleDeleteTask}
                      />
                    ))}
                  </AnimatePresence>

                  {colTasks.length === 0 && (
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
                          ? `Move into ${col.title}`
                          : "Drag a card here or add one below"}
                      </p>
                    </div>
                  )}
                </div>

                {/* Inline Quick Add */}
                <div className="mt-3 pt-2">
                  {quickAddCol === col.id ? (
                    <div className="flex flex-col gap-2 p-2 rounded-xl bg-white dark:bg-zinc-900 border border-indigo-500/50 shadow-sm">
                      <input
                        type="text"
                        autoFocus
                        value={quickAddTitle}
                        onChange={(e) => setQuickAddTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleQuickAddSubmit();
                          } else if (e.key === "Escape") {
                            setQuickAddCol(null);
                            setQuickAddTitle("");
                          }
                        }}
                        disabled={createTaskMutation.isPending}
                        placeholder="Task title..."
                        className="w-full bg-transparent text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none px-1 py-1 disabled:opacity-50"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={createTaskMutation.isPending}
                          onClick={() => {
                            setQuickAddCol(null);
                            setQuickAddTitle("");
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={createTaskMutation.isPending}
                          onClick={() => handleQuickAddSubmit()}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                        >
                          {createTaskMutation.isPending ? (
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
                      onClick={() => {
                        setQuickAddCol(col.id);
                        setQuickAddTitle("");
                      }}
                      className="w-full flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-white/80 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add task</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* COMPACT LIST VIEW */
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 overflow-hidden shadow-xs"
        >
          {filteredTasks.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                No tasks found
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                {hasActiveFilters
                  ? "Try clearing your filters."
                  : "Create your first task to get started."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filteredTasks.map((task) => {
                const priorityMeta = PRIORITY_CONFIG[task.priority];
                const due = formatDeadlineBadge(task.deadline);
                return (
                  <div
                    key={task.id}
                    onClick={() => openEditModal(task)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveStatus(
                            task.id,
                            task.status === "done" ? "todo" : "done"
                          );
                        }}
                        aria-label="Toggle done"
                        className="mt-0.5 sm:mt-0 cursor-pointer shrink-0"
                      >
                        <CheckCircle2
                          className={`h-4.5 w-4.5 transition-colors ${
                            task.status === "done"
                              ? "text-emerald-500"
                              : "text-zinc-300 dark:text-zinc-700 hover:text-indigo-500"
                          }`}
                        />
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            task.status === "done"
                              ? "line-through text-zinc-400"
                              : "text-zinc-900 dark:text-zinc-100"
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 flex-wrap shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${priorityMeta.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                        {priorityMeta.label}
                      </span>
                      {task.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[11px] font-semibold"
                        >
                          {tag}
                        </span>
                      ))}
                      {due && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 px-1.5">
                          <Calendar className="h-3 w-3" />
                          {due.label}
                        </span>
                      )}
                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleMoveStatus(task.id, e.target.value as TaskStatus)
                        }
                        aria-label="Change task status"
                        className="h-7 px-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none cursor-pointer"
                      >
                        {KANBAN_COLUMNS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* Create / Edit Task Modal */}
      <TaskModal
        open={modalOpen}
        initialStatus={modalDefaultStatus}
        task={editingTask}
        isSubmitting={createTaskMutation.isPending}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}
