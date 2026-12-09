"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Pin, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import NoteAttachmentsEditor from "@/components/notes/note-attachments-editor";
import NoteFolderSelect from "@/components/notes/note-folder-select";
import NoteTagsEditor from "@/components/notes/note-tags-editor";
import {
  useNoteEditorModal,
  type UseNoteEditorModalParams,
} from "@/hooks/notes/use-note-editor-modal";
import type { CalendarNoteFolder, CalendarNoteItem } from "@/types/calendar";

interface NoteEditorModalProps extends UseNoteEditorModalParams {
  open: boolean;
  folders: CalendarNoteFolder[];
  onDelete?: (note: CalendarNoteItem) => void;
}

function NoteEditorModalInner(props: Omit<NoteEditorModalProps, "open">) {
  const {
    note,
    folders,
    isSubmitting = false,
    isUploadingAttachment = false,
    onClose,
    onDelete,
  } = props;

  const modal = useNoteEditorModal(props);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={note ? "Edit note" : "Create note"}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={!modal.isBusy ? onClose : undefined}
        className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              {note ? "Edit Note" : "Create New Note"}
            </h2>
            {!note && (
              <button
                type="button"
                disabled={modal.isBusy}
                onClick={modal.togglePinned}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                  modal.isPinned
                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Pin className="h-3 w-3" />
                {modal.isPinned ? "Pinned" : "Pin"}
              </button>
            )}
          </div>
          <button
            type="button"
            disabled={modal.isBusy}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={modal.handleSubmit} className="p-6 flex flex-col gap-4">
          {modal.error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold">
              {modal.error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Title
              </label>
              <input
                type="text"
                autoFocus
                disabled={modal.isBusy}
                value={modal.title}
                onChange={(e) => {
                  modal.setTitle(e.target.value);
                  if (modal.error) modal.setError("");
                }}
                placeholder="Note title..."
                className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:opacity-60"
              />
            </div>
            <NoteFolderSelect
              value={modal.folderId}
              folders={folders}
              disabled={modal.isBusy}
              readOnly={!note}
              onChange={modal.setFolderId}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Content
              </label>
              <span className="text-[11px] text-zinc-400">
                {modal.wordCount} {modal.wordCount === 1 ? "word" : "words"}
              </span>
            </div>
            <textarea
              rows={7}
              disabled={modal.isBusy}
              value={modal.content}
              onChange={(e) => modal.setContent(e.target.value)}
              placeholder="Write your notes, ideas, meeting summaries, or markdown snippets..."
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-3 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 leading-relaxed resize-y disabled:opacity-60"
            />
          </div>

          <NoteTagsEditor
            tags={modal.tags}
            newTag={modal.newTag}
            onNewTagChange={modal.setNewTag}
            onAddTag={modal.handleAddTag}
            onRemoveTag={modal.handleRemoveTag}
          />

          <NoteAttachmentsEditor
            isEditMode={Boolean(note)}
            attachments={modal.attachments}
            pendingFiles={modal.pendingFiles}
            isSubmitting={isSubmitting}
            isUploading={isUploadingAttachment}
            onSelectFile={modal.handleSelectAttachmentFile}
            onRemovePendingFile={modal.handleRemovePendingFile}
            onValidationError={modal.setError}
          />

          <div className="flex items-center justify-between gap-2 pt-4 mt-1 border-t border-zinc-100 dark:border-zinc-800/80">
            {note && onDelete ? (
              <button
                type="button"
                disabled={modal.isBusy}
                onClick={() => onDelete(note)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Note
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={modal.isBusy}
                onClick={onClose}
                className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={modal.isBusy}
                className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{note ? "Saving..." : "Creating..."}</span>
                  </>
                ) : note ? (
                  "Save Changes"
                ) : (
                  "Create Note"
                )}
              </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function NoteEditorModal({
  open,
  ...rest
}: NoteEditorModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <NoteEditorModalInner
          key={
            rest.note
              ? `edit-note-${rest.note.id}`
              : `new-note-${rest.defaultFolderId || "none"}`
          }
          {...rest}
        />
      )}
    </AnimatePresence>
  );
}
