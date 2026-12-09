import { normalizePagination } from "@/components/ui/pagination";
import type {
  ApiCalendarNote,
  CalendarNoteAttachment,
  CalendarNoteItem,
} from "@/types/calendar";
import type {
  GetNotesResponse,
  NoteMutationResponse,
  PaginatedNotesResult,
} from "@/types/note";

export function extractFolderId(folderId: unknown): string | null {
  if (typeof folderId === "string" && folderId.trim()) return folderId.trim();
  if (folderId && typeof folderId === "object" && "_id" in folderId) {
    const rawId = (folderId as { _id?: unknown })._id;
    return typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  }
  return null;
}

export function normalizeAttachment(
  raw: unknown
): CalendarNoteAttachment | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const fileUrl = String(
    item.fileUrl ?? item.url ?? item.secure_url ?? item.path ?? ""
  ).trim();
  const fileName = String(
    item.fileName ??
      item.filename ??
      item.originalName ??
      item.originalname ??
      item.name ??
      "Attachment"
  ).trim();
  const rawType = item.fileType ?? item.mimetype ?? item.mimeType ?? item.type;
  const fileType =
    typeof rawType === "string" && rawType.trim() ? rawType : undefined;

  if (!fileUrl && !fileName) return null;
  return { fileName: fileName || "Attachment", fileUrl, fileType };
}

export function normalizeAttachments(raw: unknown): CalendarNoteAttachment[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeAttachment)
    .filter((item): item is CalendarNoteAttachment => item !== null);
}

export function mapApiNote(note: ApiCalendarNote): CalendarNoteItem {
  const id =
    note._id ||
    ("id" in note && typeof (note as { id?: unknown }).id === "string"
      ? String((note as { id?: unknown }).id)
      : "");

  return {
    id,
    userId: note.userId,
    title: note.title,
    content: note.content || "",
    folderId: extractFolderId(note.folderId),
    date: note.date,
    tags: Array.isArray(note.tags) ? note.tags.filter(Boolean) : [],
    attachments: normalizeAttachments(note.attachments),
    isPinned: Boolean(note.isPinned),
    isArchived: Boolean(note.isArchived),
    status: (note.status || "ACTIVE").toUpperCase(),
    deletedAt: note.deletedAt ?? null,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export function extractNoteObject(raw: unknown): CalendarNoteItem | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj._id === "string" || typeof obj.id === "string") {
    if ("title" in obj || "attachments" in obj) {
      return mapApiNote(obj as unknown as ApiCalendarNote);
    }
  }
  if (obj.note && typeof obj.note === "object") {
    return extractNoteObject(obj.note);
  }
  return null;
}

export function extractSingleNote(
  resData: NoteMutationResponse | ApiCalendarNote,
  fallbackError: string
): CalendarNoteItem | null {
  if (resData && typeof resData === "object" && "success" in resData) {
    if (resData.success === false) {
      throw new Error(resData.message || fallbackError);
    }
    return extractNoteObject(resData.data);
  }

  return extractNoteObject(resData);
}

export function extractPaginatedNotes(
  payload: GetNotesResponse | ApiCalendarNote[],
  page: number,
  limit: number,
  filterFn: (note: ApiCalendarNote) => boolean,
  fallbackError: string
): PaginatedNotesResult {
  if (
    payload &&
    !Array.isArray(payload) &&
    typeof payload === "object" &&
    payload.success === false
  ) {
    throw new Error(payload.message || fallbackError);
  }

  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];

  const items = rawList.filter(filterFn).map(mapApiNote);
  const rawPagination =
    !Array.isArray(payload) && payload?.pagination
      ? payload.pagination
      : undefined;

  return {
    items,
    pagination: normalizePagination(rawPagination, items.length, page, limit),
  };
}
