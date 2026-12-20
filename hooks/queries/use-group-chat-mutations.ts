"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { emitChatLeaveConversation } from "@/lib/social-socket-emitters";
import { CONVERSATIONS_QUERY_KEY } from "@/hooks/queries/social-query-keys";
import { MY_SUBSCRIPTION_QUERY_KEY } from "@/hooks/queries/use-payment-query";
import { chatService } from "@/services/chat";
import { socialRealtimeStore } from "@/store/social-realtime-store";
import type { ChatConversationItem } from "@/types/social";

export function useAddGroupMembersMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      conversationId,
      participantIds,
    }: {
      conversationId: string;
      participantIds: string[];
    }) => chatService.addGroupMembers(conversationId, participantIds),
    onSuccess: (updated, { conversationId }) => {
      if (updated) {
        queryClient.setQueriesData<ChatConversationItem[]>(
          { queryKey: CONVERSATIONS_QUERY_KEY },
          (prev) => {
            if (!Array.isArray(prev)) return prev;
            return prev.map((c) => (c.id === conversationId ? updated : c));
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    },
  });
}

export function useRemoveGroupMemberMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      conversationId,
      userId,
    }: {
      conversationId: string;
      userId: string;
      isSelf: boolean;
    }) => chatService.removeGroupMember(conversationId, userId),
    onSuccess: (updated, { conversationId, userId, isSelf }) => {
      if (isSelf) {
        emitChatLeaveConversation(conversationId);
        if (socialRealtimeStore.getActiveConversationId() === conversationId) {
          socialRealtimeStore.setActiveConversationId(null);
        }
        queryClient.setQueriesData<ChatConversationItem[]>(
          { queryKey: CONVERSATIONS_QUERY_KEY },
          (prev) =>
            Array.isArray(prev)
              ? prev.filter((c) => c.id !== conversationId)
              : prev
        );
        queryClient.invalidateQueries({ queryKey: MY_SUBSCRIPTION_QUERY_KEY });
      } else {
        queryClient.setQueriesData<ChatConversationItem[]>(
          { queryKey: CONVERSATIONS_QUERY_KEY },
          (prev) => {
            if (!Array.isArray(prev)) return prev;
            return prev.map((c) => {
              if (c.id !== conversationId) return c;
              if (updated) return updated;
              return {
                ...c,
                participants: c.participants.filter((p) => p.id !== userId),
              };
            });
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    },
  });
}

export function useDisbandGroupMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) =>
      chatService.disbandGroupConversation(conversationId),
    onSuccess: (_data, conversationId) => {
      emitChatLeaveConversation(conversationId);
      if (socialRealtimeStore.getActiveConversationId() === conversationId) {
        socialRealtimeStore.setActiveConversationId(null);
      }
      socialRealtimeStore.clearTypingForConversation(conversationId);
      queryClient.setQueriesData<ChatConversationItem[]>(
        { queryKey: CONVERSATIONS_QUERY_KEY },
        (prev) =>
          Array.isArray(prev)
            ? prev.filter((c) => c.id !== conversationId)
            : prev
      );
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MY_SUBSCRIPTION_QUERY_KEY });
    },
  });
}
