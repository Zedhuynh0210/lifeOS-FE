"use client";

import { useQuery } from "@tanstack/react-query";
import { callService } from "@/services/call";
import type { CallSessionItem } from "@/types/call";

export const ACTIVE_CALL_QUERY_KEY = ["conversation-active-call"] as const;

export const getActiveCallQueryKey = (conversationId: string) =>
  [...ACTIVE_CALL_QUERY_KEY, conversationId] as const;

export function useActiveConversationCallQuery(
  conversationId?: string | null,
  enabled = true
) {
  return useQuery<CallSessionItem | null>({
    queryKey: getActiveCallQueryKey(conversationId || ""),
    queryFn: () => callService.getActiveCallByConversation(conversationId!),
    enabled: enabled && Boolean(conversationId),
    staleTime: 10 * 1000,
  });
}
