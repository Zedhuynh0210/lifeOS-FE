"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DEFAULT_PAGE_LIMIT } from "@/components/ui/pagination";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import { NOTE_FOLDERS_QUERY_KEY } from "@/hooks/queries/use-note-folders-query";
import {
  NOTES_QUERY_KEY,
  invalidateNoteQueries,
  mapNotesInCaches,
  restoreNoteCaches,
  snapshotNoteCaches,
} from "@/hooks/queries/note-cache-helpers";
import { toVnDateInputValue } from "@/lib/date";
import { noteService } from "@/services/note";
import type { CalendarDayData } from "@/types/calendar";
import type {
  CreateNotePayload,
  GetNotesParams,
  MoveNotesFolderPayload,
  PaginatedNotesResult,
  UpdateNotePayload,
} from "@/types/note";

export { NOTES_QUERY_KEY };

export function useNotesQuery(params?: GetNotesParams, enabled = true) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const normalizedParams: GetNotesParams = {
    page,
    limit,
    ...(params?.date ? { date: params.date } : {}),
    ...(params?.folderId ? { folderId: params.folderId } : {}),
    ...(params?.status ? { status: params.status } : {}),
    ...(typeof params?.isPinned === "boolean"
      ? { isPinned: params.isPinned }
      : {}),
    ...(typeof params?.isArchived === "boolean"
      ? { isArchived: params.isArchived }
      : {}),
  };

  return useQuery<PaginatedNotesResult>({
    queryKey: [...NOTES_QUERY_KEY, normalizedParams],
    queryFn: () => noteService.getNotes(normalizedParams),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useCreateNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateNotePayload) => noteService.createNote(payload),
    onSuccess: (createdNote, variables) => {
      if (createdNote) {
        const targetDateKey =
          toVnDateInputValue(createdNote.date) || variables.date || "";

        const noteQueries = queryClient.getQueriesData<PaginatedNotesResult>({
          queryKey: NOTES_QUERY_KEY,
        });
        noteQueries.forEach(([queryKey, prev]) => {
          if (!prev || prev.pagination.page !== 1) return;
          const filter = queryKey[1] as GetNotesParams | undefined;
          if (filter?.date && targetDateKey && filter.date !== targetDateKey) {
            return;
          }
          if (filter?.folderId && filter.folderId !== createdNote.folderId) {
            return;
          }
          if (prev.items.some((n) => n.id === createdNote.id)) return;
          const total = prev.pagination.total + 1;
          const limit = prev.pagination.limit;
          queryClient.setQueryData<PaginatedNotesResult>(queryKey, {
            items: [createdNote, ...prev.items].slice(0, limit),
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / limit)),
            },
          });
        });

        queryClient.setQueriesData<CalendarDayData>(
          { queryKey: CALENDAR_DAY_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            if (targetDateKey && prev.date !== targetDateKey) return prev;
            if (prev.notes.some((n) => n.id === createdNote.id)) return prev;
            const nextNotes = [createdNote, ...prev.notes];
            return {
              ...prev,
              notes: nextNotes,
              summary: { ...prev.summary, notesCount: nextNotes.length },
            };
          }
        );
      }

      invalidateNoteQueries(queryClient);
    },
  });
}

export interface UpdateNoteVariables {
  id: string;
  payload: UpdateNotePayload;
}

export function useUpdateNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateNoteVariables) =>
      noteService.updateNote(id, payload),
    onMutate: async ({ id, payload }) => {
      const snapshot = await snapshotNoteCaches(queryClient);
      const now = new Date().toISOString();

      mapNotesInCaches(queryClient, (notes) =>
        notes.map((n) =>
          n.id === id
            ? {
                ...n,
                title: payload.title.trim(),
                content: payload.content ?? n.content,
                folderId:
                  payload.folderId !== undefined ? payload.folderId : n.folderId,
                date: payload.date ?? n.date,
                tags: payload.tags ?? n.tags,
                updatedAt: now,
              }
            : n
        )
      );

      return snapshot;
    },
    onError: (_err, _vars, context) => restoreNoteCaches(queryClient, context),
    onSuccess: (updatedNote) => {
      if (updatedNote) {
        mapNotesInCaches(queryClient, (notes) =>
          notes.map((n) => (n.id === updatedNote.id ? updatedNote : n))
        );
      }
    },
    onSettled: () => {
      invalidateNoteQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
    },
  });
}

export interface UploadNoteAttachmentVariables {
  noteId: string;
  file: File;
}

export function useUploadNoteAttachmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, file }: UploadNoteAttachmentVariables) =>
      noteService.uploadAttachment(noteId, file),
    onSuccess: (result, { noteId }) => {
      if (result.updatedNote) {
        const updatedNote = result.updatedNote;
        mapNotesInCaches(queryClient, (notes) =>
          notes.map((n) => (n.id === updatedNote.id ? updatedNote : n))
        );
      } else if (result.uploadedAttachment) {
        const uploaded = result.uploadedAttachment;
        mapNotesInCaches(queryClient, (notes) =>
          notes.map((n) =>
            n.id === noteId
              ? { ...n, attachments: [...n.attachments, uploaded] }
              : n
          )
        );
      }
      invalidateNoteQueries(queryClient);
    },
  });
}

export interface ToggleNotePinVariables {
  id: string;
  isPinned: boolean;
}

export function useToggleNotePinMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isPinned }: ToggleNotePinVariables) =>
      noteService.togglePin(id, isPinned),
    onMutate: async ({ id, isPinned }) => {
      const snapshot = await snapshotNoteCaches(queryClient);
      mapNotesInCaches(queryClient, (notes) =>
        notes.map((n) => (n.id === id ? { ...n, isPinned } : n))
      );
      return snapshot;
    },
    onError: (_err, _vars, context) => restoreNoteCaches(queryClient, context),
    onSuccess: (updatedNote) => {
      if (updatedNote) {
        mapNotesInCaches(queryClient, (notes) =>
          notes.map((n) => (n.id === updatedNote.id ? updatedNote : n))
        );
      }
    },
    onSettled: () => invalidateNoteQueries(queryClient),
  });
}

export function useMoveNotesFolderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MoveNotesFolderPayload) =>
      noteService.moveNotesToFolder(payload),
    onMutate: async (payload) => {
      const snapshot = await snapshotNoteCaches(queryClient);
      const idSet =
        payload.noteIds && payload.noteIds.length > 0
          ? new Set(payload.noteIds)
          : null;

      mapNotesInCaches(queryClient, (notes) =>
        notes.map((note) => {
          const matchesIds = idSet ? idSet.has(note.id) : false;
          const matchesSourceFolder =
            !idSet &&
            payload.sourceFolderId &&
            note.folderId === payload.sourceFolderId;

          if (!matchesIds && !matchesSourceFolder) return note;
          return { ...note, folderId: payload.targetFolderId ?? null };
        })
      );

      return snapshot;
    },
    onError: (_err, _vars, context) => restoreNoteCaches(queryClient, context),
    onSettled: () => {
      invalidateNoteQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
    },
  });
}
