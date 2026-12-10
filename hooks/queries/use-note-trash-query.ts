"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import { NOTE_FOLDERS_QUERY_KEY } from "@/hooks/queries/use-note-folders-query";
import {
  DELETED_NOTES_QUERY_KEY,
  NOTES_QUERY_KEY,
  invalidateNoteQueries,
  restoreNoteCaches,
  snapshotNoteCaches,
} from "@/hooks/queries/note-cache-helpers";
import { noteService } from "@/services/note";
import type { CalendarDayData } from "@/types/calendar";
import type { PaginatedNotesResult } from "@/types/note";

export { DELETED_NOTES_QUERY_KEY };

export function useDeletedNotesQuery(
  page = 1,
  limit = 100,
  enabled = true
) {
  return useQuery<PaginatedNotesResult>({
    queryKey: [...DELETED_NOTES_QUERY_KEY, { page, limit }],
    queryFn: () => noteService.getDeletedNotes(page, limit),
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useDeleteNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => noteService.deleteNote(id),
    onMutate: async (id) => {
      const snapshot = await snapshotNoteCaches(queryClient);

      queryClient.setQueriesData<PaginatedNotesResult>(
        { queryKey: NOTES_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.filter((n) => n.id !== id);
          if (nextItems.length === prev.items.length) return prev;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: nextItems,
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
      );

      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const nextNotes = prev.notes.filter((n) => n.id !== id);
          if (nextNotes.length === prev.notes.length) return prev;
          return {
            ...prev,
            notes: nextNotes,
            summary: { ...prev.summary, notesCount: nextNotes.length },
          };
        }
      );

      return snapshot;
    },
    onError: (_err, _id, context) => restoreNoteCaches(queryClient, context),
    onSettled: () => {
      invalidateNoteQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: DELETED_NOTES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
    },
  });
}

export function useRestoreNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => noteService.restoreNote(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: DELETED_NOTES_QUERY_KEY });
      const previousDeleted = queryClient.getQueriesData<PaginatedNotesResult>({
        queryKey: DELETED_NOTES_QUERY_KEY,
      });

      queryClient.setQueriesData<PaginatedNotesResult>(
        { queryKey: DELETED_NOTES_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.filter((n) => n.id !== id);
          if (nextItems.length === prev.items.length) return prev;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: nextItems,
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
      );

      return { previousDeleted };
    },
    onError: (_err, _id, context) => {
      context?.previousDeleted?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      invalidateNoteQueries(queryClient);
      queryClient.invalidateQueries({ queryKey: DELETED_NOTES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
    },
  });
}

export function usePurgeNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => noteService.purgeNote(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: DELETED_NOTES_QUERY_KEY });
      const previousDeleted = queryClient.getQueriesData<PaginatedNotesResult>({
        queryKey: DELETED_NOTES_QUERY_KEY,
      });

      queryClient.setQueriesData<PaginatedNotesResult>(
        { queryKey: DELETED_NOTES_QUERY_KEY },
        (prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.filter((n) => n.id !== id);
          if (nextItems.length === prev.items.length) return prev;
          const total = Math.max(0, prev.pagination.total - 1);
          return {
            items: nextItems,
            pagination: {
              ...prev.pagination,
              total,
              pages: Math.max(1, Math.ceil(total / prev.pagination.limit)),
            },
          };
        }
      );

      return { previousDeleted };
    },
    onError: (_err, _id, context) => {
      context?.previousDeleted?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: DELETED_NOTES_QUERY_KEY });
    },
  });
}
