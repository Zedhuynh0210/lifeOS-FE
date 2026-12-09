"use client";

import { Loader2 } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import NoteDeleteModal from "@/components/notes/note-delete-modal";
import NoteDetailModal from "@/components/notes/note-detail-modal";
import NoteEditorModal from "@/components/notes/note-editor-modal";
import NoteFolderModal from "@/components/notes/note-folder-modal";
import NoteFoldersGrid from "@/components/notes/note-folders-grid";
import NotesCollectionPanel from "@/components/notes/notes-collection-panel";
import NotesHeader from "@/components/notes/notes-header";
import NotesToolbar from "@/components/notes/notes-toolbar";
import type { UseNotesPageReturn } from "@/hooks/notes/use-notes-page";

export type NotesViewProps = UseNotesPageReturn;

export default function NotesView(props: NotesViewProps) {
  const {
    isCheckingAuth,
    isLoading,
    isFetching,
    scope,
    activeFolder,
    folders,
    filteredFolders,
    folderNoteCounts,
    filteredNotes,
    availableTags,
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    displayMode,
    setDisplayMode,
    hasActiveFilters,
    clearFilters,
    handleSelectScope,
    handleOpenFolder,
    handleRefresh,
  } = props;

  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const isFoldersOverview = scope.type === "folders";

  const scopeTitle =
    scope.type === "folders"
      ? "All Note Folders"
      : scope.type === "folder"
        ? activeFolder?.name || "Folder"
        : scope.type === "pinned"
          ? "Pinned Notes"
          : scope.type === "unfiled"
            ? "Unfiled Notes"
            : scope.type === "archived"
              ? "Archived Notes"
              : "All Notes";

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        {isFoldersOverview && <Navbar />}

        <main
          className={`flex-1 ${
            isFoldersOverview ? "pt-24" : "pt-8"
          } pb-20 px-4 sm:px-6 max-w-[1400px] w-full mx-auto`}
        >
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading notes workspace...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <NotesHeader
                isFoldersOverview={isFoldersOverview}
                activeFolder={activeFolder}
                scopeTitle={scopeTitle}
                notesCount={filteredNotes.length}
                isFetching={isFetching}
                onBack={() => handleSelectScope({ type: "folders" })}
                onRefresh={handleRefresh}
                onCreateFolder={props.openCreateFolderModal}
                onCreateNote={props.openCreateNoteModal}
              />

              {/* Main Workspace Panel (Folders Gallery / Notes Inside Folder) */}
              <div className="w-full flex flex-col gap-4">
                  {isFoldersOverview && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-900 dark:text-white">
                        <span>{scopeTitle}</span>
                        <span className="px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                          {filteredFolders.length}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Toolbar */}
                  <NotesToolbar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    placeholder={
                      isFoldersOverview
                        ? "Search folders..."
                        : `Search in ${scopeTitle.toLowerCase()}...`
                    }
                    showTagAndViewControls={!isFoldersOverview}
                    selectedTag={selectedTag}
                    onTagChange={setSelectedTag}
                    availableTags={availableTags}
                    displayMode={displayMode}
                    onDisplayModeChange={setDisplayMode}
                    hasActiveFilters={hasActiveFilters}
                    onClearFilters={clearFilters}
                  />

                  {/* Main Body */}
                  {isFoldersOverview ? (
                    <NoteFoldersGrid
                      folders={filteredFolders}
                      folderNoteCounts={folderNoteCounts}
                      isLoading={isLoading}
                      onOpenFolder={handleOpenFolder}
                      onCreateFolder={props.openCreateFolderModal}
                      onEditFolder={props.openEditFolderModal}
                      onDeleteFolder={props.requestDeleteFolder}
                    />
                  ) : (
                    <NotesCollectionPanel
                      scopeTitle={scopeTitle}
                      notes={filteredNotes}
                      folders={folders}
                      displayMode={displayMode}
                      isLoading={isLoading}
                      hasActiveFilters={hasActiveFilters}
                      onCreateNote={props.openCreateNoteModal}
                      onViewNote={props.openViewNoteModal}
                      onEditNote={props.openEditNoteModal}
                      onTogglePin={props.handleTogglePinNote}
                      onDeleteNote={props.requestDeleteNote}
                    />
                  )}
              </div>
            </div>
          )}
        </main>

        <FooterSection />

        <NoteFolderModal
          open={props.folderModalOpen}
          folder={props.editingFolder}
          isSubmitting={props.isSavingFolder}
          onClose={props.closeFolderModal}
          onSave={props.handleSaveFolder}
        />

        <NoteDetailModal
          note={props.viewingNote}
          folder={
            props.viewingNote?.folderId
              ? (folderMap.get(props.viewingNote.folderId) ?? null)
              : null
          }
          onClose={props.closeViewNoteModal}
        />

        <NoteEditorModal
          open={props.noteModalOpen}
          note={props.editingNote}
          defaultFolderId={props.defaultFolderIdForNewNote}
          folders={folders}
          isSubmitting={props.isSavingNote}
          isUploadingAttachment={props.isUploadingAttachment}
          onClose={props.closeNoteModal}
          onSave={props.handleSaveNote}
          onUploadAttachment={props.handleUploadAttachment}
          onDelete={props.requestDeleteNote}
        />

        <NoteDeleteModal
          target={props.deleteTarget}
          isDeleting={props.isDeletingTarget}
          onCancel={props.cancelDelete}
          onConfirm={props.confirmDelete}
        />
      </div>
    </UserOnlyGuard>
  );
}
