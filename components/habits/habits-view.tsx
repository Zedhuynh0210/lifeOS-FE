"use client";

import { History, Loader2, Lock } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import Pagination from "@/components/ui/pagination";
import HabitDeleteModal from "@/components/habits/habit-delete-modal";
import HabitDetailModal from "@/components/habits/habit-detail-modal";
import HabitEditorModal from "@/components/habits/habit-editor-modal";
import HabitMonthlyHeatmap from "@/components/habits/habit-monthly-heatmap";
import HabitRecentActivity from "@/components/habits/habit-recent-activity";
import HabitsGrid from "@/components/habits/habits-grid";
import HabitsHeader from "@/components/habits/habits-header";
import HabitsStatsBar from "@/components/habits/habits-stats-bar";
import HabitsToolbar from "@/components/habits/habits-toolbar";
import type { UseHabitsPageReturn } from "@/hooks/habits/use-habits-page";

export type HabitsViewProps = UseHabitsPageReturn;

export default function HabitsView(props: HabitsViewProps) {
  const {
    isCheckingAuth,
    selectedDate,
    todayKey,
    dateMode,
    isLoadingDay,
    isFetchingAny,
    isFetchingHabits,
    checkingInIds,
    calendarViewYear,
    calendarViewMonth,
    calendarMonthData,
    isCalendarMonthLoading,
    isCalendarMonthFetching,
    handleShiftCalendarMonth,
    handleJumpCalendarToday,
    filteredHabits,
    pagination,
    handlePageChange,
    stats,
    recentDashboardLogs,
    last7DateKeys,
    searchQuery,
    setSearchQuery,
    frequencyFilter,
    setFrequencyFilter,
    statusFilter,
    setStatusFilter,
    displayMode,
    setDisplayMode,
    hasActiveFilters,
    clearFilters,
    editorOpen,
    editingHabit,
    isSavingHabit,
    openCreateModal,
    openEditModal,
    closeEditorModal,
    handleSaveHabit,
    viewingHabit,
    viewingHabitLogs,
    viewingHabitCountsByDate,
    viewingHabitStats,
    isLoadingViewingLogs,
    isLoadingViewingStats,
    openDetailModal,
    openDetailModalById,
    closeDetailModal,
    deletingHabit,
    isDeletingHabit,
    requestDeleteHabit,
    cancelDeleteHabit,
    confirmDeleteHabit,
    handleSelectDate,
    handleToggleCheckIn,
    handleToggleCheckInForDate,
    handleToggleActive,
    handleRefresh,
  } = props;

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-[1400px] w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading habits workspace...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <HabitsHeader
                completedCount={stats.completedCount}
                totalActiveCount={stats.totalActiveCount}
                isFetching={isFetchingAny}
                onRefresh={handleRefresh}
                onCreateHabit={openCreateModal}
              />

              {/* Bento Overview: Left 2x2 Stats + Right Monthly Habit Heatmap */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                <div className="xl:col-span-5">
                  <HabitsStatsBar stats={stats} />
                </div>
                <div className="xl:col-span-7">
                  <HabitMonthlyHeatmap
                    viewYear={calendarViewYear}
                    viewMonth={calendarViewMonth}
                    selectedDate={selectedDate}
                    todayKey={todayKey}
                    calendarMonthData={calendarMonthData}
                    isLoading={isCalendarMonthLoading}
                    isFetching={isCalendarMonthFetching}
                    onShiftMonth={handleShiftCalendarMonth}
                    onJumpToday={handleJumpCalendarToday}
                    onSelectDate={handleSelectDate}
                  />
                </div>
              </div>

              {/* Date Context Banner for Past or Future Dates */}
              {dateMode !== "today" && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl border text-xs font-medium ${
                    dateMode === "future"
                      ? "bg-sky-500/8 border-sky-500/25 text-sky-700 dark:text-sky-300"
                      : "bg-amber-500/8 border-amber-500/25 text-amber-800 dark:text-amber-300"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {dateMode === "future" ? (
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <History className="h-3.5 w-3.5 shrink-0" />
                    )}
                    {dateMode === "future"
                      ? "Viewing an upcoming date — planned habits are shown below and check-ins are locked."
                      : "Viewing past history — completed and missed habits are shown below. You can still check in retroactively to update streaks."}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectDate(todayKey)}
                    className="font-bold underline underline-offset-2 hover:opacity-80 cursor-pointer shrink-0"
                  >
                    Jump to Today
                  </button>
                </div>
              )}

              <HabitsToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                frequencyFilter={frequencyFilter}
                onFrequencyFilterChange={setFrequencyFilter}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                displayMode={displayMode}
                onDisplayModeChange={setDisplayMode}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters}
              />

              <HabitsGrid
                habits={filteredHabits}
                selectedDate={selectedDate}
                dateMode={dateMode}
                last7DateKeys={last7DateKeys}
                displayMode={displayMode}
                isLoading={isLoadingDay}
                checkingInIds={checkingInIds}
                hasActiveFilters={hasActiveFilters}
                onCreateHabit={openCreateModal}
                onClearFilters={clearFilters}
                onToggleCheckIn={handleToggleCheckIn}
                onViewDetail={openDetailModal}
                onEditHabit={openEditModal}
                onToggleActive={handleToggleActive}
                onDeleteHabit={requestDeleteHabit}
              />

              <Pagination
                pagination={pagination}
                onPageChange={handlePageChange}
                isLoading={isFetchingHabits}
                itemLabel="habits"
              />

              <HabitRecentActivity
                logs={recentDashboardLogs}
                onSelectHabitById={openDetailModalById}
              />
            </div>
          )}
        </main>

        <FooterSection />

        <HabitEditorModal
          open={editorOpen}
          habit={editingHabit}
          isSubmitting={isSavingHabit}
          onClose={closeEditorModal}
          onSave={handleSaveHabit}
        />

        <HabitDetailModal
          habit={viewingHabit}
          logs={viewingHabitLogs}
          dailyCountsByDate={viewingHabitCountsByDate}
          statistics={viewingHabitStats}
          isLoadingLogs={isLoadingViewingLogs}
          isLoadingStats={isLoadingViewingStats}
          selectedDate={selectedDate}
          todayKey={todayKey}
          dateMode={dateMode}
          isCheckingIn={
            viewingHabit ? checkingInIds.includes(viewingHabit.id) : false
          }
          onClose={closeDetailModal}
          onToggleCheckIn={handleToggleCheckIn}
          onToggleCheckInForDate={handleToggleCheckInForDate}
          onEdit={openEditModal}
        />

        <HabitDeleteModal
          habit={deletingHabit}
          isDeleting={isDeletingHabit}
          onCancel={cancelDeleteHabit}
          onConfirm={confirmDeleteHabit}
        />
      </div>
    </UserOnlyGuard>
  );
}
