import {
  File,
  FileArchive,
  FileCode,
  FileSpreadsheet,
  FileText,
  Film,
  Image as ImageIcon,
  Music,
  Presentation,
  type LucideIcon,
} from "lucide-react";

export type AttachmentKind =
  | "image"
  | "video"
  | "audio"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "presentation"
  | "archive"
  | "code"
  | "other";

export interface AttachmentVisualMeta {
  kind: AttachmentKind;
  ext: string;
  badge: string;
  icon: LucideIcon;
  iconBg: string;
  badgeStyle: string;
}

export function getFileExtension(nameOrUrl?: string): string {
  if (!nameOrUrl) return "";
  const clean = nameOrUrl.split("?")[0].split("#")[0];
  const parts = clean.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
}

export function getAttachmentMeta(
  fileName: string,
  fileType?: string,
  fileUrl?: string
): AttachmentVisualMeta {
  const mime = (fileType || "").toLowerCase();
  const ext = getFileExtension(fileName) || getFileExtension(fileUrl);

  if (
    mime.startsWith("image/") ||
    ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "ico", "avif"].includes(
      ext
    )
  ) {
    return {
      kind: "image",
      ext,
      badge: ext ? ext.toUpperCase() : "IMG",
      icon: ImageIcon,
      iconBg: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/20",
      badgeStyle: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
    };
  }

  if (
    mime.startsWith("video/") ||
    ["mp4", "webm", "mov", "mkv", "avi", "m4v"].includes(ext)
  ) {
    return {
      kind: "video",
      ext,
      badge: ext ? ext.toUpperCase() : "VIDEO",
      icon: Film,
      iconBg:
        "bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-500/20",
      badgeStyle: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    };
  }

  if (
    mime.startsWith("audio/") ||
    ["mp3", "wav", "ogg", "m4a", "flac", "aac"].includes(ext)
  ) {
    return {
      kind: "audio",
      ext,
      badge: ext ? ext.toUpperCase() : "AUDIO",
      icon: Music,
      iconBg:
        "bg-pink-500/12 text-pink-600 dark:text-pink-400 border-pink-500/20",
      badgeStyle: "bg-pink-500/12 text-pink-600 dark:text-pink-400",
    };
  }

  if (mime === "application/pdf" || ext === "pdf") {
    return {
      kind: "pdf",
      ext: ext || "pdf",
      badge: "PDF",
      icon: FileText,
      iconBg: "bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/20",
      badgeStyle: "bg-red-500/12 text-red-600 dark:text-red-400",
    };
  }

  if (
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    mime === "text/csv" ||
    ["xls", "xlsx", "csv", "ods"].includes(ext)
  ) {
    return {
      kind: "spreadsheet",
      ext,
      badge: ext ? ext.toUpperCase() : "SHEET",
      icon: FileSpreadsheet,
      iconBg:
        "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      badgeStyle: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    };
  }

  if (
    mime.includes("presentation") ||
    mime.includes("powerpoint") ||
    ["ppt", "pptx", "odp", "key"].includes(ext)
  ) {
    return {
      kind: "presentation",
      ext,
      badge: ext ? ext.toUpperCase() : "SLIDE",
      icon: Presentation,
      iconBg:
        "bg-orange-500/12 text-orange-600 dark:text-orange-400 border-orange-500/20",
      badgeStyle: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
    };
  }

  if (
    mime.includes("word") ||
    ["doc", "docx", "odt", "rtf", "pages"].includes(ext)
  ) {
    return {
      kind: "document",
      ext,
      badge: ext ? ext.toUpperCase() : "DOC",
      icon: FileText,
      iconBg:
        "bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/20",
      badgeStyle: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
    };
  }

  if (
    mime.includes("zip") ||
    mime.includes("rar") ||
    mime.includes("compressed") ||
    mime.includes("tar") ||
    ["zip", "rar", "7z", "tar", "gz", "bz2"].includes(ext)
  ) {
    return {
      kind: "archive",
      ext,
      badge: ext ? ext.toUpperCase() : "ZIP",
      icon: FileArchive,
      iconBg:
        "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/20",
      badgeStyle: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    };
  }

  if (
    mime.startsWith("text/") ||
    mime.includes("json") ||
    mime.includes("xml") ||
    mime.includes("javascript") ||
    [
      "txt",
      "md",
      "json",
      "js",
      "jsx",
      "ts",
      "tsx",
      "html",
      "css",
      "py",
      "java",
      "c",
      "cpp",
      "sql",
      "xml",
      "yml",
      "yaml",
      "env",
      "log",
    ].includes(ext)
  ) {
    return {
      kind: "code",
      ext,
      badge: ext ? ext.toUpperCase() : "TEXT",
      icon: FileCode,
      iconBg:
        "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
      badgeStyle: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
    };
  }

  return {
    kind: "other",
    ext,
    badge: ext ? ext.toUpperCase().slice(0, 6) : "FILE",
    icon: File,
    iconBg:
      "bg-zinc-500/12 text-zinc-600 dark:text-zinc-300 border-zinc-500/20",
    badgeStyle:
      "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300",
  };
}

export function isOfficeViewerSupported(meta: AttachmentVisualMeta): boolean {
  if (meta.ext === "csv" || meta.ext === "ods" || meta.ext === "odt") {
    return false;
  }
  return (
    meta.kind === "document" ||
    meta.kind === "spreadsheet" ||
    meta.kind === "presentation"
  );
}

export function isInlinePreviewable(meta: AttachmentVisualMeta): boolean {
  return (
    meta.kind === "image" ||
    meta.kind === "video" ||
    meta.kind === "audio" ||
    meta.kind === "pdf" ||
    meta.kind === "document" ||
    meta.kind === "spreadsheet" ||
    meta.kind === "presentation" ||
    meta.kind === "code"
  );
}

export function getBrowserViewUrl(
  fileUrl: string,
  meta: AttachmentVisualMeta
): string {
  if (!fileUrl) return "";
  const encoded = encodeURIComponent(fileUrl);

  if (isOfficeViewerSupported(meta)) {
    return `https://view.officeapps.live.com/op/view.aspx?src=${encoded}`;
  }
  if (
    meta.kind === "pdf" ||
    meta.kind === "document" ||
    meta.kind === "spreadsheet" ||
    meta.kind === "presentation"
  ) {
    return `https://docs.google.com/gview?url=${encoded}`;
  }
  return fileUrl;
}

export function getEmbedPreviewUrl(
  fileUrl: string,
  meta: AttachmentVisualMeta,
  engine: "office" | "google" = "office"
): string {
  if (!fileUrl) return "";
  const encoded = encodeURIComponent(fileUrl);

  if (engine === "office" && isOfficeViewerSupported(meta)) {
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encoded}`;
  }
  if (
    meta.kind === "pdf" ||
    meta.kind === "document" ||
    meta.kind === "spreadsheet" ||
    meta.kind === "presentation"
  ) {
    return `https://docs.google.com/gview?url=${encoded}&embedded=true`;
  }
  return fileUrl;
}
