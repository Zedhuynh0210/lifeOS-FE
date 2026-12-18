"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getChatMediaQueryKey } from "@/hooks/queries/social-query-keys";
import { chatService } from "@/services/chat";
import type {
  ChatMediaEntry,
  ChatMediaPageResult,
  ChatMediaTabType,
} from "@/types/chat-media";

export function useConversationMediaPanel(
  conversationId: string | null,
  isOpen: boolean
) {
  const [activeTab, setActiveTabState] = useState<ChatMediaTabType>("MEDIA");
  const [extraPages, setExtraPages] = useState<ChatMediaEntry[]>([]);
  const [loadedPage, setLoadedPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const resetKey = `${conversationId ?? ""}:${activeTab}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setExtraPages([]);
    setLoadedPage(1);
    setIsLoadingMore(false);
  }

  const mediaQuery = useQuery<ChatMediaPageResult>({
    queryKey: getChatMediaQueryKey(conversationId || "", activeTab),
    queryFn: () =>
      chatService.getConversationMedia(conversationId!, {
        type: activeTab,
        page: 1,
        limit: 30,
      }),
    enabled: isOpen && Boolean(conversationId),
    staleTime: 15 * 1000,
  });

  const firstPageItems = mediaQuery.data?.items ?? [];
  const items =
    extraPages.length === 0
      ? firstPageItems
      : [
          ...firstPageItems,
          ...extraPages.filter(
            (e) => !firstPageItems.some((f) => f.id === e.id)
          ),
        ];

  const counts = mediaQuery.data?.counts ?? { media: 0, files: 0, links: 0 };
  const totalPages = mediaQuery.data?.pagination.pages ?? 1;
  const currentPage = Math.max(
    mediaQuery.data?.pagination.page ?? 1,
    loadedPage
  );
  const hasMore = currentPage < totalPages;

  const loadMore = useCallback(async () => {
    if (!conversationId || !hasMore || isLoadingMore) return;
    const nextPage = currentPage + 1;
    setIsLoadingMore(true);
    try {
      const result = await chatService.getConversationMedia(conversationId, {
        type: activeTab,
        page: nextPage,
        limit: 30,
      });
      setExtraPages((prev) => {
        const seen = new Set(prev.map((i) => i.id));
        return [...prev, ...result.items.filter((i) => !seen.has(i.id))];
      });
      setLoadedPage(result.pagination.page);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to load more items"));
    } finally {
      setIsLoadingMore(false);
    }
  }, [conversationId, activeTab, hasMore, isLoadingMore, currentPage]);

  return {
    activeTab,
    setActiveTab: (tab: ChatMediaTabType) => setActiveTabState(tab),
    counts,
    items,
    hasMore,
    isLoading: mediaQuery.isLoading && mediaQuery.fetchStatus !== "idle",
    isFetching: mediaQuery.isFetching,
    isLoadingMore,
    loadMore,
    refetch: () => {
      setExtraPages([]);
      setLoadedPage(1);
      mediaQuery.refetch();
    },
  };
}
