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
import NoteMoveFolderModal from "@/components/notes/note-move-folder-modal";
import NotesBulkMoveBar from "@/components/notes/notes-bulk-move-bar";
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
    allFolders,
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

  const folderMap = new Map(allFolders.map((f) => [f.id, f]));
  const isFoldersOverview = scope.type === "folders";
  const activeFolderTotalNotes = activeFolder
    ? (folderNoteCounts[activeFolder.id] ?? 0)
    : 0;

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
                    canBulkMove={!isFoldersOverview && filteredNotes.length > 0}
                    isSelectionMode={props.isSelectionMode}
                    onToggleSelectionMode={props.toggleSelectionMode}
                    onMoveAllInFolder={
                      activeFolder && activeFolderTotalNotes > 0
                        ? () =>
                            props.openMoveFolderNotes(
                              activeFolder,
                              activeFolderTotalNotes
                            )
                        : undefined
                    }
                  />

                  {!isFoldersOverview && props.isSelectionMode && (
                    <NotesBulkMoveBar
                      selectedCount={props.selectedNoteIds.length}
                      totalVisibleCount={filteredNotes.length}
                      onSelectAll={() =>
                        props.selectAllVisibleNotes(
                          filteredNotes.map((n) => n.id)
                        )
                      }
                      onClearSelection={props.clearSelectedNotes}
                      onMoveSelected={() =>
                        props.openMoveSelectedNotes(activeFolder?.id ?? null)
                      }
                      onCancel={props.exitSelectionMode}
                    />
                  )}

                  {/* Main Body */}
                  {isFoldersOverview ? (
                    <NoteFoldersGrid
                      folders={filteredFolders}
                      folderNoteCounts={folderNoteCounts}
                      isLoading={isLoading}
                      onOpenFolder={handleOpenFolder}
                      onCreateFolder={props.openCreateFolderModal}
                      onEditFolder={props.openEditFolderModal}
                      onMoveFolderNotes={props.openMoveFolderNotes}
                      onDeleteFolder={props.requestDeleteFolder}
                    />
                  ) : (
                    <NotesCollectionPanel
                      scopeTitle={scopeTitle}
                      notes={filteredNotes}
                      folders={allFolders}
                      displayMode={displayMode}
                      isLoading={isLoading}
                      hasActiveFilters={hasActiveFilters}
                      isSelectionMode={props.isSelectionMode}
                      selectedNoteIds={props.selectedNoteIds}
                      onToggleSelectNote={props.toggleNoteSelection}
                      onCreateNote={props.openCreateNoteModal}
                      onViewNote={props.openViewNoteModal}
                      onEditNote={props.openEditNoteModal}
                      onMoveNote={props.openMoveSingleNote}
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
          onMoveNote={props.openMoveSingleNote}
          onClose={props.closeViewNoteModal}
        />

        <NoteEditorModal
          open={props.noteModalOpen}
          note={props.editingNote}
          defaultFolderId={props.defaultFolderIdForNewNote}
          folders={allFolders}
          isSubmitting={props.isSavingNote}
          isUploadingAttachment={props.isUploadingAttachment}
          onClose={props.closeNoteModal}
          onSave={props.handleSaveNote}
          onUploadAttachment={props.handleUploadAttachment}
          onDelete={props.requestDeleteNote}
        />

        <NoteMoveFolderModal
          target={props.moveTarget}
          folders={allFolders}
          folderNoteCounts={folderNoteCounts}
          isSubmitting={props.isMovingNotes}
          onClose={props.closeMoveModal}
          onConfirm={props.handleConfirmMove}
        />

        <NoteDeleteModal
          target={props.deleteTarget}
          isDeleting={props.isDeletingTarget}
          onCancel={props.cancelDelete}
          onConfirm={props.confirmDelete}
          onMoveFolderNotes={(folderId, count) => {
            const folder = folderMap.get(folderId);
            props.cancelDelete();
            if (folder) {
              props.openMoveFolderNotes(folder, count);
            }
          }}
        />
      </div>
    </UserOnlyGuard>
  );
}
