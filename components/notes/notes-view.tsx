"use client";

import { FileText, Loader2 } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import CalendarDayNotesTab from "@/components/calendar/calendar-day-notes-tab";
import type { UseNotesPageReturn } from "@/hooks/notes/use-notes-page";

export type NotesViewProps = UseNotesPageReturn;

export default function NotesView({
  isCheckingAuth,
  notes,
  noteFolders,
  selectedFolderId,
  setSelectedFolderId,
  isLoading,
}: NotesViewProps) {
  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-6xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading notes...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl border bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                      My Notes
                    </h1>
                    <ActiveDateBadge />
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Ghi chú và thư mục kiến thức hiển thị theo ngày đang chọn trên Calendar.
                  </p>
                </div>
              </div>

              <CalendarDayNotesTab
                notes={notes}
                noteFolders={noteFolders}
                selectedFolderId={selectedFolderId}
                onSelectFolder={setSelectedFolderId}
                isLoading={isLoading}
                showPageLink={false}
              />
            </div>
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
