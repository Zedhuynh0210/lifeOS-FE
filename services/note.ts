import apiClient from "@/lib/axios";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import {
  extractNoteObject,
  extractPaginatedNotes,
  extractSingleNote,
  mapApiNote,
  normalizeAttachment,
} from "@/services/note-normalizers";
import type {
  ApiCalendarNote,
  CalendarNoteAttachment,
  CalendarNoteItem,
} from "@/types/calendar";
import type {
  CreateNotePayload,
  GetNotesParams,
  GetNotesResponse,
  MoveNotesFolderPayload,
  MoveNotesFolderResult,
  NoteMutationResponse,
  PaginatedNotesResult,
  UpdateNotePayload,
} from "@/types/note";

export { mapApiNote };

export const MAX_NOTE_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10MB

export interface UploadAttachmentResult {
  updatedNote?: CalendarNoteItem;
  uploadedAttachment?: CalendarNoteAttachment;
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

    return extractPaginatedNotes(
      response.data,
      page,
      limit,
      (n) => {
        const status = (n.status || "ACTIVE").toUpperCase();
        return (
          Boolean(n?._id) &&
          status !== "DELETED" &&
          status !== "PURGED" &&
          !n.deletedAt
        );
      },
      "Failed to fetch notes"
    );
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

  async updateNote(
    id: string,
    payload: UpdateNotePayload
  ): Promise<CalendarNoteItem | null> {
    const body: UpdateNotePayload = {
      title: payload.title.trim(),
      content: payload.content ?? "",
      ...(payload.folderId !== undefined ? { folderId: payload.folderId } : {}),
      ...(payload.date ? { date: payload.date } : {}),
      tags: payload.tags ?? [],
    };

    const response = await apiClient.put<
      NoteMutationResponse | ApiCalendarNote
    >(`notes/${encodeURIComponent(id)}`, body);

    return extractSingleNote(response.data, "Failed to update note");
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

  async moveNotesToFolder(
    payload: MoveNotesFolderPayload
  ): Promise<MoveNotesFolderResult> {
    const body: MoveNotesFolderPayload = {
      ...(payload.noteIds && payload.noteIds.length > 0
        ? { noteIds: payload.noteIds }
        : {}),
      ...(payload.sourceFolderId
        ? { sourceFolderId: payload.sourceFolderId }
        : {}),
      targetFolderId: payload.targetFolderId ?? null,
    };

    const response = await apiClient.patch<Record<string, unknown>>(
      "notes/move-folder",
      body
    );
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
          : "Failed to move notes"
      );
    }

    const data =
      resData && typeof resData === "object" && "data" in resData
        ? (resData.data as Record<string, unknown> | undefined)
        : undefined;

    const rawCount =
      data?.modifiedCount ??
      data?.movedCount ??
      data?.count ??
      payload.noteIds?.length ??
      0;

    return {
      movedCount: Number.isFinite(Number(rawCount)) ? Number(rawCount) : 0,
      targetFolderId: payload.targetFolderId ?? null,
      message: typeof resData?.message === "string" ? resData.message : undefined,
    };
  },

  async getDeletedNotes(
    page = 1,
    limit = 100
  ): Promise<PaginatedNotesResult> {
    const response = await apiClient.get<GetNotesResponse | ApiCalendarNote[]>(
      "notes",
      { params: { status: "DELETED", page, limit } }
    );

    return extractPaginatedNotes(
      response.data,
      page,
      limit,
      (n) => {
        const status = (n.status || "").toUpperCase();
        return (
          Boolean(n?._id) &&
          status !== "PURGED" &&
          (status === "DELETED" || Boolean(n.deletedAt))
        );
      },
      "Failed to fetch deleted notes"
    );
  },

  async deleteNote(id: string): Promise<CalendarNoteItem | null> {
    const response = await apiClient.delete<
      NoteMutationResponse | ApiCalendarNote
    >(`notes/${encodeURIComponent(id)}`);

    return extractSingleNote(response.data, "Failed to delete note");
  },

  async restoreNote(id: string): Promise<CalendarNoteItem | null> {
    const response = await apiClient.patch<
      NoteMutationResponse | ApiCalendarNote
    >(`notes/${encodeURIComponent(id)}/restore`);

    return extractSingleNote(response.data, "Failed to restore note");
  },

  async purgeNote(id: string): Promise<void> {
    const response = await apiClient.delete<NoteMutationResponse>(
      `notes/${encodeURIComponent(id)}/purge`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(resData.message || "Failed to permanently delete note");
    }
  },
};
