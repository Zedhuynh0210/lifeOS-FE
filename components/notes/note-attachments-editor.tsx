"use client";

import { useRef } from "react";
import { FileUp, Loader2, Paperclip, X } from "lucide-react";
import {
  getAttachmentMeta,
  getBrowserViewUrl,
} from "@/components/notes/note-attachment-helpers";
import { MAX_NOTE_ATTACHMENT_BYTES } from "@/services/note";
import type { CalendarNoteAttachment } from "@/types/calendar";

interface NoteAttachmentsEditorProps {
  isEditMode: boolean;
  attachments: CalendarNoteAttachment[];
  pendingFiles: File[];
  isSubmitting: boolean;
  isUploading: boolean;
  onSelectFile: (file: File) => void;
  onRemovePendingFile: (index: number) => void;
  onValidationError: (message: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function NoteAttachmentsEditor({
  isEditMode,
  attachments,
  pendingFiles,
  isSubmitting,
  isUploading,
  onSelectFile,
  onRemovePendingFile,
  onValidationError,
}: NoteAttachmentsEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const totalCount = attachments.length + pendingFiles.length;
  const disabled = isSubmitting || isUploading;

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > MAX_NOTE_ATTACHMENT_BYTES) {
      onValidationError("Attachment file must be 10MB or smaller.");
      return;
    }

    onSelectFile(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <Paperclip className="h-3.5 w-3.5" />
          Attachments {totalCount > 0 ? `(${totalCount})` : ""}
        </span>

        <button
          type="button"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-indigo-500" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <FileUp className="h-3 w-3 text-indigo-500" />
              <span>Upload File (max 10MB)</span>
            </>
          )}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          disabled={disabled}
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {totalCount > 0 ? (
        <div className="flex flex-wrap gap-2">
          {attachments.map((file, idx) => {
            const meta = getAttachmentMeta(
              file.fileName,
              file.fileType,
              file.fileUrl
            );
            const Icon = meta.icon;
            const viewUrl = getBrowserViewUrl(file.fileUrl, meta);
            return (
              <a
                key={`${file.fileUrl}-${file.fileName}-${idx}`}
                href={viewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:border-indigo-500/40 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 max-w-full transition-colors"
              >
                <span
                  className={`h-6 w-6 rounded-md border flex items-center justify-center shrink-0 ${meta.iconBg}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="truncate max-w-[180px]">{file.fileName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase leading-none shrink-0 ${meta.badgeStyle}`}
                >
                  {meta.badge}
                </span>
              </a>
            );
          })}

          {pendingFiles.map((file, idx) => {
            const meta = getAttachmentMeta(file.name, file.type);
            const Icon = meta.icon;
            return (
              <span
                key={`${file.name}-${file.size}-${idx}`}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-xs font-medium text-indigo-700 dark:text-indigo-300"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate max-w-[150px]">{file.name}</span>
                <span className="text-[10px] opacity-75">
                  ({formatFileSize(file.size)})
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRemovePendingFile(idx)}
                  aria-label={`Remove ${file.name}`}
                  className="p-0.5 rounded hover:bg-indigo-500/20 cursor-pointer disabled:opacity-50"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      ) : (
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
          {isEditMode
            ? "Supports all file types (images, PDF, Word, Excel, ZIP, audio, video, text/code...) up to 10MB."
            : "Supports all file types up to 10MB — selected files will upload automatically when the note is created."}
        </p>
      )}
    </div>
  );
}
