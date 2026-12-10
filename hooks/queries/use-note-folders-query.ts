"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import { noteFolderService } from "@/services/note-folder";
import type { CalendarDayData, CalendarNoteFolder } from "@/types/calendar";
import type {
  CreateNoteFolderPayload,
  UpdateNoteFolderPayload,
} from "@/types/note";

export const NOTE_FOLDERS_QUERY_KEY = ["note-folders"] as const;

export function useNoteFoldersQuery(enabled = true) {
  return useQuery<CalendarNoteFolder[]>({
    queryKey: NOTE_FOLDERS_QUERY_KEY,
    queryFn: () => noteFolderService.getNoteFolders(),
    enabled,
    staleTime: 30 * 1000,
  });
}

export function useCreateNoteFolderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateNoteFolderPayload) =>
      noteFolderService.createNoteFolder(payload),
    onSuccess: (createdFolder) => {
      if (createdFolder) {
        queryClient.setQueryData<CalendarNoteFolder[]>(
          NOTE_FOLDERS_QUERY_KEY,
          (prev) => {
            if (!prev) return [createdFolder];
            if (prev.some((f) => f.id === createdFolder.id)) return prev;
            return [createdFolder, ...prev];
          }
        );

        queryClient.setQueriesData<CalendarDayData>(
          { queryKey: CALENDAR_DAY_QUERY_KEY },
          (prev) => {
            if (!prev) return prev;
            const exists = prev.noteFolders.some(
              (f) => f.id === createdFolder.id
            );
            if (exists) return prev;
            return {
              ...prev,
              noteFolders: [createdFolder, ...prev.noteFolders],
            };
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
    },
  });
}

export function useUpdateNoteFolderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateNoteFolderPayload;
    }) => noteFolderService.updateNoteFolder(id, payload),
    onSuccess: (updatedFolder, variables) => {
      const nextPatch = {
        name: updatedFolder?.name ?? variables.payload.name.trim(),
        color: updatedFolder?.color ?? variables.payload.color,
      };

      queryClient.setQueryData<CalendarNoteFolder[]>(
        NOTE_FOLDERS_QUERY_KEY,
        (prev) =>
          prev
            ? prev.map((f) =>
                f.id === variables.id
                  ? { ...f, ...nextPatch, ...(updatedFolder ?? {}) }
                  : f
              )
            : prev
      );

      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) =>
          prev
            ? {
                ...prev,
                noteFolders: prev.noteFolders.map((f) =>
                  f.id === variables.id
                    ? { ...f, ...nextPatch, ...(updatedFolder ?? {}) }
                    : f
                ),
              }
            : prev
      );

      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
    },
  });
}

export function useDeleteNoteFolderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => noteFolderService.deleteNoteFolder(id),
    onSuccess: (_deleted, id) => {
      queryClient.setQueryData<CalendarNoteFolder[]>(
        NOTE_FOLDERS_QUERY_KEY,
        (prev) => (prev ? prev.filter((f) => f.id !== id) : prev)
      );

      queryClient.setQueriesData<CalendarDayData>(
        { queryKey: CALENDAR_DAY_QUERY_KEY },
        (prev) =>
          prev
            ? {
                ...prev,
                noteFolders: prev.noteFolders.filter((f) => f.id !== id),
              }
            : prev
      );

      queryClient.invalidateQueries({ queryKey: NOTE_FOLDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
    },
  });
}
