"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Archive, Folder, Paperclip, Pin, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import NoteTagsEditor from "@/components/notes/note-tags-editor";
import type { CalendarNoteFolder, CalendarNoteItem } from "@/types/calendar";
import type { NoteFormPayload } from "@/types/note";

interface NoteEditorModalProps {
  open: boolean;
  note: CalendarNoteItem | null;
  defaultFolderId: string | null;
  folders: CalendarNoteFolder[];
  onClose: () => void;
  onSave: (payload: NoteFormPayload, existingId?: string) => void;
  onDelete?: (note: CalendarNoteItem) => void;
}

function NoteEditorModalInner({
  note,
  defaultFolderId,
  folders,
  onClose,
  onSave,
  onDelete,
}: Omit<NoteEditorModalProps, "open">) {
  const [title, setTitle] = useState(() => note?.title ?? "");
  const [content, setContent] = useState(() => note?.content ?? "");
  const [folderId, setFolderId] = useState<string>(
    () => note?.folderId ?? defaultFolderId ?? ""
  );
  const [tags, setTags] = useState<string[]>(() => note?.tags ?? []);
  const [newTag, setNewTag] = useState("");
  const [isPinned, setIsPinned] = useState(() => note?.isPinned ?? false);
  const [isArchived, setIsArchived] = useState(() => note?.isArchived ?? false);
  const [error, setError] = useState("");

  const attachments = note?.attachments ?? [];
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const handleAddTag = (raw?: string) => {
    const val = (raw ?? newTag).trim().replace(/^#/, "");
    if (!val) return;
    if (!tags.includes(val)) setTags((prev) => [...prev, val]);
    if (!raw) setNewTag("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a note title.");
      return;
    }
    onSave(
      {
        title: title.trim(),
        content,
        folderId: folderId || null,
        tags,
        isPinned,
        isArchived,
        attachments,
      },
      note?.id
    );
  };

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
        onClick={onClose}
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
            <button
              type="button"
              onClick={() => setIsPinned((p) => !p)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                isPinned
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Pin className="h-3 w-3" />
              {isPinned ? "Pinned" : "Pin"}
            </button>
            <button
              type="button"
              onClick={() => setIsArchived((a) => !a)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                isArchived
                  ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Archive className="h-3 w-3" />
              {isArchived ? "Archived" : "Archive"}
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold">
              {error}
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
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Note title..."
                className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Folder className="h-3.5 w-3.5" />
                Folder
              </label>
              <select
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="w-full h-[42px] rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3 text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              >
                <option value="">Unfiled (No Folder)</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Content
              </label>
              <span className="text-[11px] text-zinc-400">
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
            </div>
            <textarea
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your notes, ideas, meeting summaries, or markdown snippets..."
              className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 px-3.5 py-3 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 leading-relaxed resize-y"
            />
          </div>

          <NoteTagsEditor
            tags={tags}
            newTag={newTag}
            onNewTagChange={setNewTag}
            onAddTag={handleAddTag}
            onRemoveTag={(t) => setTags((p) => p.filter((x) => x !== t))}
          />

          {attachments.length > 0 && (
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Paperclip className="h-3.5 w-3.5" />
                Attachments ({attachments.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {attachments.map((file, idx) => (
                  <a
                    key={`${file.fileName}-${idx}`}
                    href={file.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <Paperclip className="h-3 w-3" />
                    {file.fileName}
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-4 mt-1 border-t border-zinc-100 dark:border-zinc-800/80">
            {note && onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(note)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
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
                onClick={onClose}
                className="h-9 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 cursor-pointer"
              >
                {note ? "Save Changes" : "Create Note"}
              </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function NoteEditorModal(props: NoteEditorModalProps) {
  const { open, note, defaultFolderId } = props;
  return (
    <AnimatePresence>
      {open && (
        <NoteEditorModalInner
          key={note ? `edit-note-${note.id}` : `new-note-${defaultFolderId || "none"}`}
          {...props}
        />
      )}
    </AnimatePresence>
  );
}
