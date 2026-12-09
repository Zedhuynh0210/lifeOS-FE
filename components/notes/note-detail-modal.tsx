"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  FileText,
  FolderInput,
  Paperclip,
  Pin,
  Tag,
  X,
} from "lucide-react";
import NoteAttachmentCard from "@/components/notes/note-attachment-card";
import NoteAttachmentPreviewModal from "@/components/notes/note-attachment-preview-modal";
import { Button } from "@/components/ui/button";
import { formatVnDateTime } from "@/lib/date";
import type {
  CalendarNoteAttachment,
  CalendarNoteFolder,
  CalendarNoteItem,
} from "@/types/calendar";

interface NoteDetailModalProps {
  note: CalendarNoteItem | null;
  folder: CalendarNoteFolder | null;
  onMoveNote?: (note: CalendarNoteItem) => void;
  onClose: () => void;
}

export default function NoteDetailModal({
  note,
  folder,
  onMoveNote,
  onClose,
}: NoteDetailModalProps) {
  const [previewFile, setPreviewFile] = useState<CalendarNoteAttachment | null>(
    null
  );

  useEffect(() => {
    if (!note) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [note, onClose]);

  const handleCloseDetail = () => {
    setPreviewFile(null);
    onClose();
  };

  const accentColor = folder?.color || "#6366f1";
  const updatedLabel = note
    ? formatVnDateTime(note.updatedAt || note.createdAt)
    : null;

  return (
    <AnimatePresence>
      {note && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Note details"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleCloseDetail}
            className="fixed inset-0 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div
              className="h-1.5 w-full shrink-0"
              style={{ backgroundColor: accentColor }}
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: `${accentColor}15`,
                    borderColor: `${accentColor}30`,
                    color: accentColor,
                  }}
                >
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white break-words leading-snug">
                    {note.title}
                  </h2>
                  <div className="flex items-center gap-2 flex-wrap mt-1.5">
                    {folder && (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: accentColor }}
                        />
                        {folder.name}
                      </span>
                    )}
                    {note.isPinned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-semibold">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </span>
                    )}
                    {updatedLabel && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                        <Clock className="h-3 w-3" />
                        {updatedLabel}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseDetail}
                aria-label="Close note details"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-5">
              <div className="rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800/80 p-4 min-h-[140px]">
                {note.content.trim() ? (
                  <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">
                    {note.content}
                  </p>
                ) : (
                  <p className="text-xs italic text-zinc-400 dark:text-zinc-500">
                    This note has no content yet.
                  </p>
                )}
              </div>

              {note.tags.length > 0 && (
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <Tag className="h-3.5 w-3.5" />
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-semibold"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {note.attachments.length > 0 && (
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <Paperclip className="h-3.5 w-3.5" />
                    Attachments ({note.attachments.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {note.attachments.map((file, idx) => (
                      <NoteAttachmentCard
                        key={`${file.fileUrl}-${file.fileName}-${idx}`}
                        file={file}
                        onPreview={setPreviewFile}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-2 px-6 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 shrink-0">
              {onMoveNote ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onMoveNote(note)}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderInput className="h-3.5 w-3.5 text-sky-500" />
                  Move to Folder
                </Button>
              ) : (
                <span />
              )}
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDetail}
                className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </Button>
            </div>
          </motion.div>

          <NoteAttachmentPreviewModal
            file={previewFile}
            onClose={() => setPreviewFile(null)}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
