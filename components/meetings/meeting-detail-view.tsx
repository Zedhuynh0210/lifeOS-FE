"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Loader2,
  Maximize2,
  RefreshCw,
} from "lucide-react";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import Navbar from "@/components/navbar";
import EndMeetingModal from "@/components/meetings/end-meeting-modal";
import FaceRequiredModal from "@/components/meetings/face-required-modal";
import InviteMeetingMembersModal from "@/components/meetings/invite-meeting-members-modal";
import MeetingAttendanceHistoryTab from "@/components/meetings/meeting-attendance-history-tab";
import MeetingDetailHeader from "@/components/meetings/meeting-detail-header";
import MeetingFormModal from "@/components/meetings/meeting-form-modal";
import MeetingParticipantsCard from "@/components/meetings/meeting-participants-card";
import MeetingTasksPanel from "@/components/meetings/meeting-tasks-panel";
import type { UseMeetingDetailReturn } from "@/hooks/meetings/use-meeting-detail";

export default function MeetingDetailView({
  isCheckingAuth,
  currentUserId,
  meeting,
  isHost,
  isCurrentUserKicked,
  isInThisMeeting,
  isRoomMinimized,
  activeTab,
  setActiveTab,
  meetingTasks,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  refetch,
  isStarting,
  isJoining,
  isEnding,
  isRsvpBusy,
  handleStartMeeting,
  handleJoinMeeting,
  handleExpandMeetingRoom,
  handleRsvp,
  isEditModalOpen,
  openEditModal,
  closeEditModal,
  isUpdating,
  handleUpdateMeeting,
  isInviteModalOpen,
  openInviteModal,
  closeInviteModal,
  eligibleInviteFriends,
  isLoadingFriends,
  isInviting,
  handleInviteParticipants,
  isEndModalOpen,
  openEndModal,
  closeEndModal,
  handleConfirmEndMeeting,
  isFaceRequiredModalOpen,
  closeFaceRequiredModal,
}: UseMeetingDetailReturn) {
  const isActiveLifecycle =
    meeting?.status === "SCHEDULED" || meeting?.status === "ONGOING";
  const needsRsvp =
    !isHost && isActiveLifecycle && meeting?.myInviteStatus === "INVITED";

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col transition-colors duration-300">
        <Navbar />

        <div className="pt-24 px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between gap-3">
          <Link
            href="/meetings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Meetings</span>
          </Link>

          {meeting && !isInThisMeeting && (
            <button
              type="button"
              disabled={isFetching}
              onClick={refetch}
              className="h-8 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          )}
        </div>

        <main className="flex-1 pt-4 pb-16 px-4 sm:px-6 max-w-7xl w-full mx-auto">

          {isCheckingAuth || isLoading ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading meeting room...</p>
            </div>
          ) : isError || !meeting ? (
            <div className="max-w-md mx-auto mt-12 rounded-2xl border border-rose-500/25 bg-white dark:bg-zinc-900/80 p-8 text-center flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h1 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Could not load meeting
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={refetch}
                className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {isRoomMinimized && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <p className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 truncate">
                      You are currently live in this meeting room.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExpandMeetingRoom}
                    className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Expand Video Room</span>
                  </button>
                </div>
              )}

              <MeetingDetailHeader
                meeting={meeting}
                isHost={isHost}
                isCurrentUserKicked={isCurrentUserKicked}
                isInRoom={isInThisMeeting}
                isActiveLifecycle={Boolean(isActiveLifecycle)}
                needsRsvp={Boolean(needsRsvp)}
                isStarting={isStarting}
                isJoining={isJoining}
                isEnding={isEnding}
                isRsvpBusy={isRsvpBusy}
                onStartMeeting={() => void handleStartMeeting()}
                onJoinMeeting={() => void handleJoinMeeting()}
                onOpenEdit={openEditModal}
                onOpenEnd={openEndModal}
                onRsvp={(st) => void handleRsvp(st)}
              />

              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-zinc-900/75 border border-zinc-200/80 dark:border-zinc-800/80 w-fit max-w-full overflow-x-auto shadow-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  className={`h-9 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTab === "overview"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Overview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("tasks")}
                  className={`h-9 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTab === "tasks"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  <span>Tasks</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                      activeTab === "tasks"
                        ? "bg-white/20 text-white"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {meetingTasks.summary.total}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("attendance")}
                  className={`h-9 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTab === "attendance"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  <span>Attendance</span>
                </button>
              </div>

              {activeTab === "overview" ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  <section className="lg:col-span-2 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/75 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-indigo-500" />
                      <h2 className="text-sm font-extrabold text-zinc-950 dark:text-white">
                        Meeting Agenda
                      </h2>
                    </div>

                    {meeting.agenda ? (
                      <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 p-4 text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                        {meeting.agenda}
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-400 py-4">
                        No agenda notes added for this meeting yet.
                      </p>
                    )}
                  </section>

                  <MeetingParticipantsCard
                    participants={meeting.participants}
                    pinnedUserId={meeting.controls.pinnedUserId}
                    currentUserId={currentUserId}
                    isHost={isHost}
                    canInvite={Boolean(isActiveLifecycle)}
                    onOpenInvite={openInviteModal}
                  />
                </div>
              ) : activeTab === "tasks" ? (
                <MeetingTasksPanel
                  participants={meeting.participants}
                  currentUserId={currentUserId}
                  isHost={isHost}
                  tasksState={meetingTasks}
                />
              ) : (
                <MeetingAttendanceHistoryTab
                  meetingId={meeting.id}
                  isHost={isHost}
                  fallbackSettings={meeting.attendanceSettings}
                />
              )}
            </div>
          )}
        </main>

        <MeetingFormModal
          open={isEditModalOpen}
          editingMeeting={meeting}
          friends={[]}
          isLoadingFriends={false}
          groupConversations={[]}
          isSubmitting={isUpdating}
          onClose={closeEditModal}
          onCreate={async () => {}}
          onUpdate={handleUpdateMeeting}
        />

        <InviteMeetingMembersModal
          meeting={isInviteModalOpen ? meeting : null}
          friends={eligibleInviteFriends}
          isLoadingFriends={isLoadingFriends}
          isSubmitting={isInviting}
          onClose={closeInviteModal}
          onSubmit={handleInviteParticipants}
        />

        <EndMeetingModal
          open={isEndModalOpen}
          title={meeting?.title || "Meeting"}
          isSubmitting={isEnding}
          onClose={closeEndModal}
          onConfirm={() => void handleConfirmEndMeeting()}
        />

        <FaceRequiredModal
          open={isFaceRequiredModalOpen}
          onClose={closeFaceRequiredModal}
        />
      </div>
    </UserOnlyGuard>
  );
}
