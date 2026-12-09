import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { CALENDAR_DAY_QUERY_KEY } from "@/hooks/queries/use-calendar-query";
import type { CalendarDayData, CalendarNoteItem } from "@/types/calendar";
import type { PaginatedNotesResult } from "@/types/note";

export const NOTES_QUERY_KEY = ["notes"] as const;
export const DELETED_NOTES_QUERY_KEY = ["notes-deleted"] as const;

export async function snapshotNoteCaches(queryClient: QueryClient) {
  await queryClient.cancelQueries({ queryKey: NOTES_QUERY_KEY });
  await queryClient.cancelQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
  const previousNotes = queryClient.getQueriesData<PaginatedNotesResult>({
    queryKey: NOTES_QUERY_KEY,
  });
  const previousDayQueries = queryClient.getQueriesData<CalendarDayData>({
    queryKey: CALENDAR_DAY_QUERY_KEY,
  });
  return { previousNotes, previousDayQueries };
}

export function restoreNoteCaches(
  queryClient: QueryClient,
  context?: {
    previousNotes?: Array<[QueryKey, PaginatedNotesResult | undefined]>;
    previousDayQueries?: Array<[QueryKey, CalendarDayData | undefined]>;
  }
) {
  context?.previousNotes?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
  context?.previousDayQueries?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}

export function mapNotesInCaches(
  queryClient: QueryClient,
  updater: (notes: CalendarNoteItem[]) => CalendarNoteItem[]
) {
  queryClient.setQueriesData<PaginatedNotesResult>(
    { queryKey: NOTES_QUERY_KEY },
    (prev) => (prev ? { ...prev, items: updater(prev.items) } : prev)
  );
  queryClient.setQueriesData<CalendarDayData>(
    { queryKey: CALENDAR_DAY_QUERY_KEY },
    (prev) => (prev ? { ...prev, notes: updater(prev.notes) } : prev)
  );
}

export function invalidateNoteQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: CALENDAR_DAY_QUERY_KEY });
}
