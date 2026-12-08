"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { useCalendarDateStore } from "@/hooks/use-calendar-date-store";
import { useCalendarDayQuery } from "@/hooks/queries/use-calendar-query";

export function useNotesPage() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isCheckingAuth = !isMounted || !hasToken;

  const { selectedDate } = useCalendarDateStore();
  const [selectedFolderId, setSelectedFolderId] = useState<string>("all");
  const dayQuery = useCalendarDayQuery(selectedDate, hasToken);

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace("/login?redirect=/notes");
    }
  }, [isMounted, hasToken, router]);

  const rawNotes = useMemo(() => dayQuery.data?.notes ?? [], [dayQuery.data]);
  const noteFolders = useMemo(
    () => dayQuery.data?.noteFolders ?? [],
    [dayQuery.data]
  );

  const notes = useMemo(() => {
    const list =
      selectedFolderId === "all"
        ? rawNotes
        : rawNotes.filter((n) => n.folderId === selectedFolderId);
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [rawNotes, selectedFolderId]);

  return {
    isCheckingAuth,
    selectedDate,
    notes,
    noteFolders,
    selectedFolderId,
    setSelectedFolderId,
    isLoading: dayQuery.isLoading && dayQuery.fetchStatus !== "idle",
  };
}

export type UseNotesPageReturn = ReturnType<typeof useNotesPage>;
