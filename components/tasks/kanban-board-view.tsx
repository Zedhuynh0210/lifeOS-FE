"use client";

import DeleteTaskModal from "@/components/tasks/delete-task-modal";
import KanbanColumn from "@/components/tasks/kanban-column";
import KanbanHeader from "@/components/tasks/kanban-header";
import KanbanListView from "@/components/tasks/kanban-list-view";
import { KanbanErrorBanner, KanbanSkeleton } from "@/components/tasks/kanban-states";
import KanbanToolbar from "@/components/tasks/kanban-toolbar";
import TaskModal from "@/components/tasks/task-modal";
import Pagination from "@/components/ui/pagination";
import { KANBAN_COLUMNS } from "@/components/tasks/kanban-data";
import type { UseKanbanBoardReturn } from "@/hooks/tasks/use-kanban-board";

export type KanbanBoardViewProps = UseKanbanBoardReturn;

export default function KanbanBoardView({
  todayKey,
  scopeMode,
  activeScopeLabel,
  modalDefaultDeadline,
  handleSelectActiveDate,
  handleSelectNoDeadline,
  handleSelectThisWeek,
  handleSelectAllTasks,
  isFetching,
  isError,
  errorMessage,
  isInitialLoading,
  isSubmitting,
  searchQuery,
  setSearchQuery,
  sourceFilter,
  setSourceFilter,
  priorityFilter,
  setPriorityFilter,
  tagFilter,
  setTagFilter,
  viewMode,
  setViewMode,
  availableTags,
  filteredTasks,
  pagination,
  handlePageChange,
  totalCount,
  doneCount,
  completionRate,
  hasActiveFilters,
  clearFilters,
  handleRefetch,
  draggingTaskId,
  dragOverColumn,
  handleDragStart,
  handleDragEnd,
  handleColumnDragOver,
  handleColumnDragLeave,
  handleColumnDrop,
  quickAddCol,
  quickAddTitle,
  setQuickAddTitle,
  openQuickAdd,
  cancelQuickAdd,
  handleQuickAddSubmit,
  modalOpen,
  editingTask,
  modalDefaultStatus,
  openCreateModal,
  openEditModal,
  closeModal,
  handleSaveTask,
  isAddingSubtask,
  isUpdatingSubtask,
  isDeletingSubtask,
  handleAddSubtask,
  handleUpdateSubtask,
  handleDeleteSubtask,
  handleToggleCardSubtask,
  deletingTask,
  isDeleting,
  requestDeleteTask,
  cancelDeleteTask,
  confirmDeleteTask,
  handleMoveStatus,
}: KanbanBoardViewProps) {
  const showPagination =
    !isInitialLoading && (scopeMode === "all" || pagination.pages > 1);

  return (
    <div className="flex flex-col gap-5">
      <KanbanHeader
        scopeMode={scopeMode}
        activeScopeLabel={activeScopeLabel}
        isFetching={isFetching}
        doneCount={doneCount}
        totalCount={totalCount}
        completionRate={completionRate}
        onSelectActiveDate={handleSelectActiveDate}
        onSelectThisWeek={handleSelectThisWeek}
        onSelectNoDeadline={handleSelectNoDeadline}
        onSelectAllTasks={handleSelectAllTasks}
        onRefetch={handleRefetch}
        onCreateTask={() => openCreateModal("TODO")}
      />

      <KanbanToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sourceFilter={sourceFilter}
        onSourceChange={setSourceFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        tagFilter={tagFilter}
        onTagChange={setTagFilter}
        availableTags={availableTags}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {isError && (
        <KanbanErrorBanner message={errorMessage} onRetry={handleRefetch} />
      )}

      {isInitialLoading ? (
        <KanbanSkeleton />
      ) : viewMode === "board" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              tasks={filteredTasks.filter((t) => t.status === col.id)}
              isDropTarget={dragOverColumn === col.id}
              draggingTaskId={draggingTaskId}
              isQuickAddOpen={quickAddCol === col.id}
              quickAddTitle={quickAddTitle}
              isSubmitting={isSubmitting}
              onQuickAddTitleChange={setQuickAddTitle}
              onOpenQuickAdd={() => openQuickAdd(col.id)}
              onCancelQuickAdd={cancelQuickAdd}
              onQuickAddSubmit={handleQuickAddSubmit}
              onOpenCreateModal={() => openCreateModal(col.id)}
              onDragOver={(e) => handleColumnDragOver(e, col.id)}
              onDragLeave={(e) => handleColumnDragLeave(e, col.id)}
              onDrop={(e) => handleColumnDrop(e, col.id)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onEditTask={openEditModal}
              onMoveStatus={handleMoveStatus}
              onDeleteTask={requestDeleteTask}
              onToggleSubtask={handleToggleCardSubtask}
            />
          ))}
        </div>
      ) : (
        <KanbanListView
          tasks={filteredTasks}
          hasActiveFilters={hasActiveFilters}
          onEdit={openEditModal}
          onMoveStatus={handleMoveStatus}
        />
      )}

      {showPagination && (
        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
          isLoading={isFetching}
          itemLabel="tasks"
        />
      )}

      <TaskModal
        open={modalOpen}
        initialStatus={modalDefaultStatus}
        initialDeadline={modalDefaultDeadline}
        minDeadline={todayKey}
        task={editingTask}
        isSubmitting={isSubmitting}
        isAddingSubtask={isAddingSubtask}
        isUpdatingSubtask={isUpdatingSubtask}
        isDeletingSubtask={isDeletingSubtask}
        onClose={closeModal}
        onSave={handleSaveTask}
        onAddSubtask={handleAddSubtask}
        onUpdateSubtask={handleUpdateSubtask}
        onDeleteSubtask={handleDeleteSubtask}
      />

      <DeleteTaskModal
        task={deletingTask}
        isDeleting={isDeleting}
        onCancel={cancelDeleteTask}
        onConfirm={confirmDeleteTask}
      />
    </div>
  );
}
