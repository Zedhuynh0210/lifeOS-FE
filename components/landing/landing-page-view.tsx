"use client";

import Navbar from "@/components/navbar";
import NavigationDrawer from "@/components/landing/navigation-drawer";
import SetPasswordModal from "@/components/auth/set-password-modal";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import HeroSection from "@/components/landing/hero-section";
import StatsSection from "@/components/landing/stats-section";
import TasksSection from "@/components/landing/tasks-section";
import HabitsSection from "@/components/landing/habits-section";
import NotesSection from "@/components/landing/notes-section";
import CtaSection from "@/components/landing/cta-section";
import FooterSection from "@/components/landing/footer-section";
import type { UseLandingPageReturn } from "@/hooks/landing/use-landing-page";

export type LandingPageViewProps = UseLandingPageReturn;

export default function LandingPageView({
  containerRef,
  showSetPasswordModal,
  dismissSetPasswordModal,
  tasks,
  toggleTask,
  taskProgressPercentage,
  habits,
  toggleHabit,
  habitProgressPercentage,
  notesList,
  activeNoteId,
  setActiveNoteId,
  activeNote,
  editorMode,
  setEditorMode,
  handleNoteContentChange,
  tasksCount,
  habitsCount,
  notesCount,
  latencyCount,
}: LandingPageViewProps) {
  return (
    <UserOnlyGuard>
      <div
        ref={containerRef}
        className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 overflow-x-hidden"
      >
        <Navbar />
        <NavigationDrawer />

        <main className="flex-1 flex flex-col pt-20">
          <HeroSection
            tasks={tasks}
            toggleTask={toggleTask}
            taskProgressPercentage={taskProgressPercentage}
            habits={habits}
            toggleHabit={toggleHabit}
            habitProgressPercentage={habitProgressPercentage}
            notesList={notesList}
            activeNoteId={activeNoteId}
            setActiveNoteId={setActiveNoteId}
            activeNote={activeNote}
            editorMode={editorMode}
            setEditorMode={setEditorMode}
            handleNoteContentChange={handleNoteContentChange}
          />

          <StatsSection
            tasksCount={tasksCount}
            habitsCount={habitsCount}
            notesCount={notesCount}
            latencyCount={latencyCount}
          />

          <TasksSection />
          <HabitsSection />

          <NotesSection
            notesList={notesList}
            activeNoteId={activeNoteId}
            setActiveNoteId={setActiveNoteId}
            activeNote={activeNote}
            editorMode={editorMode}
            setEditorMode={setEditorMode}
            handleNoteContentChange={handleNoteContentChange}
          />

          <CtaSection />
        </main>

        <FooterSection />

        <SetPasswordModal
          showModal={showSetPasswordModal}
          onClose={dismissSetPasswordModal}
        />
      </div>
    </UserOnlyGuard>
  );
}
