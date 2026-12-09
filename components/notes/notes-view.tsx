"use client";

import {
  ChevronRight,
  Loader2,
  Pencil,
  Pin,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import NoteCard from "@/components/notes/note-card";
import NoteDeleteModal from "@/components/notes/note-delete-modal";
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
    folderPreviewNotes,
    filteredNotes,
    pinnedNotes,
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
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-[1400px] w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading notes workspace...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <NotesHeader
                isFetching={isFetching}
                onRefresh={handleRefresh}
                onCreateFolder={props.openCreateFolderModal}
                onCreateNote={props.openCreateNoteModal}
              />

              {/* Main Workspace Panel (Folders Gallery / Notes Inside Folder) */}
              <div className="w-full flex flex-col gap-4">
                  {/* Breadcrumb / Folder Context Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-900 dark:text-white">
                      {!isFoldersOverview && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSelectScope({ type: "folders" })}
                            className="text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                          >
                            Folders
                          </button>
                          <ChevronRight className="h-4 w-4 text-zinc-400" />
                        </>
                      )}
                      {activeFolder && (
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: activeFolder.color || "#6366f1" }}
                        />
                      )}
                      <span>{scopeTitle}</span>
                      <span className="px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                        {isFoldersOverview ? filteredFolders.length : filteredNotes.length}
                      </span>
                    </div>

                    {activeFolder && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => props.openEditFolderModal(activeFolder)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => props.requestDeleteFolder(activeFolder)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/15 text-xs font-semibold text-red-600 dark:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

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
                    <div className="flex flex-col gap-6">
                      <NoteFoldersGrid
                        folders={filteredFolders}
                        folderNoteCounts={folderNoteCounts}
                        folderPreviewNotes={folderPreviewNotes}
                        isLoading={isLoading}
                        onOpenFolder={handleOpenFolder}
                        onCreateFolder={props.openCreateFolderModal}
                        onEditFolder={props.openEditFolderModal}
                        onDeleteFolder={props.requestDeleteFolder}
                      />

                      {pinnedNotes.length > 0 && (
                        <section className="flex flex-col gap-3 pt-2">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            <Pin className="h-3.5 w-3.5 text-amber-500" />
                            <span>Pinned Notes</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {pinnedNotes.map((note) => (
                              <NoteCard
                                key={note.id}
                                note={note}
                                folder={
                                  note.folderId
                                    ? (folderMap.get(note.folderId) ?? null)
                                    : null
                                }
                                displayMode="grid"
                                onOpen={props.openEditNoteModal}
                                onTogglePin={props.handleTogglePinNote}
                                onToggleArchive={props.handleToggleArchiveNote}
                                onDelete={props.requestDeleteNote}
                              />
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  ) : (
                    <NotesCollectionPanel
                      scopeTitle={scopeTitle}
                      notes={filteredNotes}
                      folders={folders}
                      displayMode={displayMode}
                      isLoading={isLoading}
                      hasActiveFilters={hasActiveFilters}
                      onCreateNote={props.openCreateNoteModal}
                      onOpenNote={props.openEditNoteModal}
                      onTogglePin={props.handleTogglePinNote}
                      onToggleArchive={props.handleToggleArchiveNote}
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

        <NoteEditorModal
          open={props.noteModalOpen}
          note={props.editingNote}
          defaultFolderId={props.defaultFolderIdForNewNote}
          folders={folders}
          onClose={props.closeNoteModal}
          onSave={props.handleSaveNote}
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
