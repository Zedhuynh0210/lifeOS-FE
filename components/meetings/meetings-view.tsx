"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RefreshCw,
  Video,
} from "lucide-react";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import Navbar from "@/components/navbar";
import CancelMeetingModal from "@/components/meetings/cancel-meeting-modal";
import InviteMeetingMembersModal from "@/components/meetings/invite-meeting-members-modal";
import MeetingCard from "@/components/meetings/meeting-card";
import MeetingFormModal from "@/components/meetings/meeting-form-modal";
import MeetingsHeader from "@/components/meetings/meetings-header";
import type { UseMeetingsPageReturn } from "@/hooks/meetings/use-meetings-page";

export default function MeetingsView({
  isCheckingAuth,
  currentUserId,
  canHostMeeting,
  meetings,
  pagination,
  roleFilter,
  statusFilter,
  page,
  setPage,
  handleRoleChange,
  handleStatusChange,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  refetch,
  isFormModalOpen,
  editingMeeting,
  openCreateModal,
  openEditModal,
  closeFormModal,
  isSubmittingForm,
  handleCreateMeeting,
  handleUpdateMeeting,
  friends,
  eligibleInviteFriends,
  isLoadingFriends,
  groupConversations,
  rsvpBusyId,
  handleRsvp,
  invitingMeeting,
  openInviteModal,
  closeInviteModal,
  isInviting,
  handleInviteParticipants,
  cancellingMeeting,
  openCancelModal,
  closeCancelModal,
  isCancelling,
  handleConfirmCancelMeeting,
}: UseMeetingsPageReturn) {
  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 max-w-7xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading meetings...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <MeetingsHeader
                canHostMeeting={canHostMeeting}
                roleFilter={roleFilter}
                statusFilter={statusFilter}
                isFetching={isFetching}
                onRoleChange={handleRoleChange}
                onStatusChange={handleStatusChange}
                onRefresh={refetch}
                onCreateClick={openCreateModal}
              />

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-64 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 p-5 animate-pulse space-y-3"
                    >
                      <div className="h-5 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-5 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800/60" />
                      <div className="h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 mt-auto" />
                    </div>
                  ))}
                </div>
              ) : isError ? (
                <div className="rounded-2xl border border-rose-500/25 bg-white dark:bg-zinc-900/80 p-8 text-center flex flex-col items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Could not load meetings
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {errorMessage}
                  </p>
                  <button
                    type="button"
                    onClick={refetch}
                    className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : meetings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-12 text-center flex flex-col items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                    <Video className="h-6 w-6" />
                  </div>
                  <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    No meetings found
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm">
                    {statusFilter || roleFilter !== "all"
                      ? "Try clearing your filters or create a new meeting."
                      : "Schedule your first group meeting to collaborate and assign tasks in real time."}
                  </p>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-1 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Meeting</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
                    {meetings.map((meeting) => (
                      <MeetingCard
                        key={meeting.id}
                        meeting={meeting}
                        currentUserId={currentUserId}
                        isRsvpBusy={rsvpBusyId === meeting.id}
                        onRsvp={(id, st) => void handleRsvp(id, st)}
                        onEdit={openEditModal}
                        onInvite={openInviteModal}
                        onCancel={openCancelModal}
                      />
                    ))}
                  </div>

                  {pagination.pages > 1 && (
                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                        Page {page} of {pagination.pages} ({pagination.total}{" "}
                        total)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={page <= 1 || isFetching}
                          onClick={() => setPage(page - 1)}
                          className="h-8 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          disabled={page >= pagination.pages || isFetching}
                          onClick={() => setPage(page + 1)}
                          className="h-8 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                        >
                          <span>Next</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </main>

        <MeetingFormModal
          open={isFormModalOpen}
          editingMeeting={editingMeeting}
          friends={friends}
          isLoadingFriends={isLoadingFriends}
          groupConversations={groupConversations}
          isSubmitting={isSubmittingForm}
          onClose={closeFormModal}
          onCreate={handleCreateMeeting}
          onUpdate={handleUpdateMeeting}
        />

        <InviteMeetingMembersModal
          meeting={invitingMeeting}
          friends={eligibleInviteFriends}
          isLoadingFriends={isLoadingFriends}
          isSubmitting={isInviting}
          onClose={closeInviteModal}
          onSubmit={handleInviteParticipants}
        />

        <CancelMeetingModal
          meeting={cancellingMeeting}
          isSubmitting={isCancelling}
          onClose={closeCancelModal}
          onConfirm={() => void handleConfirmCancelMeeting()}
        />
      </div>
    </UserOnlyGuard>
  );
}
