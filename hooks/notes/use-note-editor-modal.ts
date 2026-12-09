"use client";

import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/axios";
import type { CalendarNoteItem } from "@/types/calendar";
import type { NoteFormPayload } from "@/types/note";

export interface UseNoteEditorModalParams {
  note: CalendarNoteItem | null;
  defaultFolderId: string | null;
  isSubmitting?: boolean;
  isUploadingAttachment?: boolean;
  onClose: () => void;
  onSave: (
    payload: NoteFormPayload,
    existingId?: string
  ) => Promise<void> | void;
  onUploadAttachment?: (
    noteId: string,
    file: File
  ) => Promise<CalendarNoteItem | null>;
}

export function useNoteEditorModal({
  note,
  defaultFolderId,
  isSubmitting = false,
  isUploadingAttachment = false,
  onClose,
  onSave,
  onUploadAttachment,
}: UseNoteEditorModalParams) {
  const [title, setTitle] = useState(() => note?.title ?? "");
  const [content, setContent] = useState(() => note?.content ?? "");
  const [folderId, setFolderId] = useState<string>(
    () => note?.folderId ?? defaultFolderId ?? ""
  );
  const [tags, setTags] = useState<string[]>(() => note?.tags ?? []);
  const [newTag, setNewTag] = useState("");
  const [isPinned, setIsPinned] = useState(() => note?.isPinned ?? false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [error, setError] = useState("");

  const attachments = note?.attachments ?? [];
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const isBusy = isSubmitting || isUploadingAttachment;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isBusy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isBusy, onClose]);

  const handleAddTag = (raw?: string) => {
    const val = (raw ?? newTag).trim().replace(/^#/, "");
    if (!val) return;
    if (!tags.includes(val)) setTags((prev) => [...prev, val]);
    if (!raw) setNewTag("");
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((item) => item !== tag));
  };

  const handleSelectAttachmentFile = async (file: File) => {
    setError("");
    if (note && onUploadAttachment) {
      try {
        await onUploadAttachment(note.id, file);
      } catch (err: unknown) {
        setError(getApiErrorMessage(err, "Failed to upload attachment."));
      }
      return;
    }
    setPendingFiles((prev) => [...prev, file]);
  };

  const handleRemovePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    if (!title.trim()) {
      setError("Please enter a note title.");
      return;
    }
    setError("");
    try {
      await onSave(
        {
          title: title.trim(),
          content,
          folderId: folderId || null,
          tags,
          isPinned,
          isArchived: false,
          attachments,
          pendingFiles,
        },
        note?.id
      );
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to save note."));
    }
  };

  return {
    title,
    setTitle,
    content,
    setContent,
    folderId,
    setFolderId,
    tags,
    newTag,
    setNewTag,
    isPinned,
    togglePinned: () => setIsPinned((prev) => !prev),
    attachments,
    pendingFiles,
    wordCount,
    isBusy,
    error,
    setError,
    handleAddTag,
    handleRemoveTag,
    handleSelectAttachmentFile,
    handleRemovePendingFile,
    handleSubmit,
  };
}
