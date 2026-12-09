"use client";

import { Download, ExternalLink, Eye } from "lucide-react";
import {
  getAttachmentMeta,
  getBrowserViewUrl,
  isInlinePreviewable,
} from "@/components/notes/note-attachment-helpers";
import type { CalendarNoteAttachment } from "@/types/calendar";

interface NoteAttachmentCardProps {
  file: CalendarNoteAttachment;
  onPreview: (file: CalendarNoteAttachment) => void;
}

export default function NoteAttachmentCard({
  file,
  onPreview,
}: NoteAttachmentCardProps) {
  const meta = getAttachmentMeta(file.fileName, file.fileType, file.fileUrl);
  const Icon = meta.icon;
  const canPreview = Boolean(file.fileUrl) && isInlinePreviewable(meta);
  const browserViewUrl = getBrowserViewUrl(file.fileUrl, meta);

  const handleOpenPreview = () => {
    if (canPreview) {
      onPreview(file);
    } else if (browserViewUrl) {
      window.open(browserViewUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:border-indigo-500/40 overflow-hidden flex flex-col transition-colors">
      {meta.kind === "image" && file.fileUrl && (
        <button
          type="button"
          onClick={handleOpenPreview}
          className="block h-32 w-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden border-b border-zinc-200/70 dark:border-zinc-800/80 cursor-pointer"
        >
          <img
            src={file.fileUrl}
            alt={file.fileName}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
          />
        </button>
      )}

      {meta.kind === "video" && file.fileUrl && (
        <div className="bg-black border-b border-zinc-200/70 dark:border-zinc-800/80">
          <video
            src={file.fileUrl}
            controls
            preload="metadata"
            className="w-full max-h-40 object-contain"
          />
        </div>
      )}

      {meta.kind === "audio" && file.fileUrl && (
        <div className="px-3 pt-2.5">
          <audio
            src={file.fileUrl}
            controls
            preload="metadata"
            className="w-full h-8"
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-2.5 p-3">
        <button
          type="button"
          onClick={handleOpenPreview}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
        >
          <div
            className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${meta.iconBg}`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {file.fileName}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider leading-none ${meta.badgeStyle}`}
              >
                {meta.badge}
              </span>
              {canPreview && (
                <span className="text-[10px] text-zinc-400 truncate">
                  Click to preview
                </span>
              )}
            </div>
          </div>
        </button>

        {file.fileUrl && (
          <div className="flex items-center gap-0.5 shrink-0">
            {canPreview && (
              <button
                type="button"
                onClick={handleOpenPreview}
                aria-label={`Preview ${file.fileName}`}
                title="Preview in browser"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            )}
            <a
              href={browserViewUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${file.fileName} in new tab`}
              title="Open in new tab"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={file.fileUrl}
              download={file.fileName}
              target="_blank"
              rel="noreferrer"
              aria-label={`Download ${file.fileName}`}
              title="Download"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
