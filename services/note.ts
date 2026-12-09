import apiClient from "@/lib/axios";
import {
  DEFAULT_PAGE_LIMIT,
  normalizePagination,
} from "@/components/ui/pagination";
import type {
  ApiCalendarNote,
  CalendarNoteAttachment,
  CalendarNoteItem,
} from "@/types/calendar";
import type {
  CreateNotePayload,
  GetNotesParams,
  GetNotesResponse,
  NoteMutationResponse,
  PaginatedNotesResult,
} from "@/types/note";

export const MAX_NOTE_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10MB

export interface UploadAttachmentResult {
  updatedNote?: CalendarNoteItem;
  uploadedAttachment?: CalendarNoteAttachment;
}

function extractFolderId(folderId: unknown): string | null {
  if (typeof folderId === "string" && folderId.trim()) return folderId.trim();
  if (folderId && typeof folderId === "object" && "_id" in folderId) {
    const rawId = (folderId as { _id?: unknown })._id;
    return typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
  }
  return null;
}

function normalizeAttachment(raw: unknown): CalendarNoteAttachment | null {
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
  const fileType = typeof rawType === "string" && rawType.trim() ? rawType : undefined;

  if (!fileUrl && !fileName) return null;
  return { fileName: fileName || "Attachment", fileUrl, fileType };
}

function normalizeAttachments(raw: unknown): CalendarNoteAttachment[] {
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
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

function extractNoteObject(raw: unknown): CalendarNoteItem | null {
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

function extractSingleNote(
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

export const noteService = {
  async getNotes(params?: GetNotesParams): Promise<PaginatedNotesResult> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
    const queryParams: Record<string, string | number | boolean> = {
      page,
      limit,
    };

    if (params?.date) queryParams.date = params.date;
    if (params?.folderId) queryParams.folderId = params.folderId;
    if (params?.status) queryParams.status = params.status;
    if (typeof params?.isPinned === "boolean") {
      queryParams.isPinned = params.isPinned;
    }
    if (typeof params?.isArchived === "boolean") {
      queryParams.isArchived = params.isArchived;
    }

    const response = await apiClient.get<GetNotesResponse | ApiCalendarNote[]>(
      "notes",
      { params: queryParams }
    );
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch notes");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const items = rawList
      .filter(
        (n) =>
          Boolean(n?._id) &&
          (n.status || "ACTIVE").toUpperCase() !== "DELETED" &&
          !n.deletedAt
      )
      .map(mapApiNote);

    const rawPagination =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      items,
      pagination: normalizePagination(rawPagination, items.length, page, limit),
    };
  },

  async createNote(
    payload: CreateNotePayload
  ): Promise<CalendarNoteItem | null> {
    const body: CreateNotePayload = {
      title: payload.title.trim(),
      content: payload.content ?? "",
      ...(payload.folderId ? { folderId: payload.folderId } : {}),
      ...(payload.date ? { date: payload.date } : {}),
      tags: payload.tags ?? [],
      attachments: payload.attachments ?? [],
      isPinned: Boolean(payload.isPinned),
      isArchived: Boolean(payload.isArchived),
    };

    const response = await apiClient.post<
      NoteMutationResponse | ApiCalendarNote
    >("notes", body);

    return extractSingleNote(response.data, "Failed to create note");
  },

  async uploadAttachment(
    noteId: string,
    file: File
  ): Promise<UploadAttachmentResult> {
    if (file.size > MAX_NOTE_ATTACHMENT_BYTES) {
      throw new Error("Attachment file must be 10MB or smaller.");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<
      NoteMutationResponse | ApiCalendarNote | Record<string, unknown>
    >(`notes/${encodeURIComponent(noteId)}/attachments`, formData);
    const resData = response.data;

    if (
      resData &&
      typeof resData === "object" &&
      "success" in resData &&
      resData.success === false
    ) {
      throw new Error(
        typeof resData.message === "string"
          ? resData.message
          : "Failed to upload attachment"
      );
    }

    const inner =
      resData && typeof resData === "object" && "data" in resData
        ? resData.data
        : resData;

    const updatedNote = extractNoteObject(inner);
    if (updatedNote) {
      return { updatedNote };
    }

    const attachmentCandidate =
      inner && typeof inner === "object" && "attachment" in inner
        ? (inner as { attachment?: unknown }).attachment
        : inner;
    const uploadedAttachment = normalizeAttachment(attachmentCandidate);
    if (uploadedAttachment) {
      return { uploadedAttachment };
    }

    return {};
  },

  async togglePin(
    id: string,
    isPinned: boolean
  ): Promise<CalendarNoteItem | null> {
    const response = await apiClient.patch<
      NoteMutationResponse | ApiCalendarNote
    >(`notes/${encodeURIComponent(id)}/pin`, { isPinned });

    return extractSingleNote(response.data, "Failed to update pin status");
  },
};
