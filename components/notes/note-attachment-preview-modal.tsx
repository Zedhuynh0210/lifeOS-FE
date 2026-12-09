"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, RefreshCw, X } from "lucide-react";
import {
  getAttachmentMeta,
  getBrowserViewUrl,
  getEmbedPreviewUrl,
  isOfficeViewerSupported,
} from "@/components/notes/note-attachment-helpers";
import type { CalendarNoteAttachment } from "@/types/calendar";

interface NoteAttachmentPreviewModalProps {
  file: CalendarNoteAttachment | null;
  onClose: () => void;
}

function PreviewModalInner({
  file,
  onClose,
}: {
  file: CalendarNoteAttachment;
  onClose: () => void;
}) {
  const meta = getAttachmentMeta(file.fileName, file.fileType, file.fileUrl);
  const Icon = meta.icon;
  const supportsOffice = isOfficeViewerSupported(meta);
  const [viewerEngine, setViewerEngine] = useState<"office" | "google">(() =>
    supportsOffice ? "office" : "google"
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  const browserViewUrl = getBrowserViewUrl(file.fileUrl, meta);
  const embedUrl = getEmbedPreviewUrl(file.fileUrl, meta, viewerEngine);

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${file.fileName}`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/75 dark:bg-black/85 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="relative z-10 w-full max-w-5xl h-[86vh] flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-zinc-200/80 dark:border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${meta.iconBg}`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate">
                {file.fileName}
              </p>
              <span
                className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider leading-none ${meta.badgeStyle}`}
              >
                {meta.badge}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {supportsOffice && (
              <button
                type="button"
                onClick={() =>
                  setViewerEngine((prev) =>
                    prev === "office" ? "google" : "office"
                  )
                }
                title="Switch document viewer engine"
                className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span className="hidden sm:inline">
                  {viewerEngine === "office" ? "Google Viewer" : "Office Viewer"}
                </span>
              </button>
            )}

            <a
              href={browserViewUrl}
              target="_blank"
              rel="noreferrer"
              title="Open in new tab"
              className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Tab</span>
            </a>

            <a
              href={file.fileUrl}
              download={file.fileName}
              target="_blank"
              rel="noreferrer"
              title="Download original file"
              className="h-8 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewer Surface */}
        <div className="flex-1 bg-zinc-100 dark:bg-zinc-950 overflow-hidden flex items-center justify-center">
          {meta.kind === "image" ? (
            <img
              src={file.fileUrl}
              alt={file.fileName}
              className="max-w-full max-h-full object-contain p-4"
            />
          ) : meta.kind === "video" ? (
            <video
              src={file.fileUrl}
              controls
              autoPlay
              className="max-w-full max-h-full"
            />
          ) : meta.kind === "audio" ? (
            <div className="p-8 w-full max-w-md flex flex-col items-center gap-4">
              <div
                className={`h-16 w-16 rounded-2xl border flex items-center justify-center ${meta.iconBg}`}
              >
                <Icon className="h-8 w-8" />
              </div>
              <p className="text-sm font-bold text-zinc-800 dark:text-zinc-100 text-center break-words">
                {file.fileName}
              </p>
              <audio src={file.fileUrl} controls autoPlay className="w-full" />
            </div>
          ) : (
            <iframe
              key={embedUrl}
              src={embedUrl}
              title={file.fileName}
              className="w-full h-full border-0 bg-white"
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function NoteAttachmentPreviewModal({
  file,
  onClose,
}: NoteAttachmentPreviewModalProps) {
  return (
    <AnimatePresence>
      {file && (
        <PreviewModalInner
          key={`${file.fileUrl}-${file.fileName}`}
          file={file}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
