"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CONVERSATIONS_QUERY_KEY,
  getChatMediaQueryKey,
  getChatMessagesQueryKey,
} from "@/hooks/queries/social-query-keys";
import {
  appendUniqueMessageInCache,
  markMessageDeletedInCache,
  prependConversationInCache,
  removeMessageForMeInCache,
  resetConversationUnreadInCache,
} from "@/hooks/queries/social-cache-helpers";
import { chatService } from "@/services/chat";
import { socialRealtimeStore } from "@/store/social-realtime-store";
import type {
  ChatConversationItem,
  ChatMessagesPageResult,
  CreateGroupConversationPayload,
  SendChatMessagePayload,
} from "@/types/social";

export function useConversationsQuery(enabled = true) {
  return useQuery<ChatConversationItem[]>({
    queryKey: CONVERSATIONS_QUERY_KEY,
    queryFn: async () => {
      const items = await chatService.getConversations();
      const presenceMap = new Map<
        string,
        { userId: string; isOnline: boolean; lastSeenAt?: string | null }
      >();

      for (const conv of items) {
        for (const participant of conv.participants) {
          if (typeof participant.isOnline === "boolean") {
            const prev = presenceMap.get(participant.id);
            presenceMap.set(participant.id, {
              userId: participant.id,
              isOnline: Boolean(prev?.isOnline || participant.isOnline),
              lastSeenAt: participant.lastSeenAt ?? prev?.lastSeenAt,
            });
          }
        }
        // Always let conv.peer.isOnline (live presence from BE) take precedence
        if (conv.peer && typeof conv.peer.isOnline === "boolean") {
          presenceMap.set(conv.peer.id, {
            userId: conv.peer.id,
            isOnline: conv.peer.isOnline,
            lastSeenAt:
              conv.peer.lastSeenAt ??
              presenceMap.get(conv.peer.id)?.lastSeenAt,
          });
        }
      }

      socialRealtimeStore.seedPresence(Array.from(presenceMap.values()));
      return items;
    },
    enabled,
    staleTime: 30 * 1000,
  });
}

export function useCreateGroupConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateGroupConversationPayload) =>
      chatService.createGroupConversation(payload),
    onSuccess: (conversation) => {
      if (conversation) {
        prependConversationInCache(queryClient, conversation);
        socialRealtimeStore.setActiveConversationId(conversation.id);
      }
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    },
  });
}

export function useChatMessagesQuery(
  conversationId?: string | null,
  enabled = true
) {
  return useQuery<ChatMessagesPageResult>({
    queryKey: getChatMessagesQueryKey(conversationId || ""),
    queryFn: () => chatService.getMessages(conversationId!, { limit: 30 }),
    enabled: enabled && Boolean(conversationId),
    staleTime: 15 * 1000,
  });
}

export function useMarkConversationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) =>
      chatService.markConversationRead(conversationId),
    onSuccess: (_data, conversationId) => {
      resetConversationUnreadInCache(queryClient, conversationId);
    },
  });
}

export interface SendMessageVariables {
  conversationId: string;
  payload: SendChatMessagePayload;
}

export function useSendMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ conversationId, payload }: SendMessageVariables) =>
      chatService.sendMessage(conversationId, payload),
    onSuccess: (message, { conversationId }) => {
      if (message) {
        appendUniqueMessageInCache(queryClient, message);
        queryClient.setQueriesData<ChatConversationItem[]>(
          { queryKey: CONVERSATIONS_QUERY_KEY },
          (prev) => {
            if (!Array.isArray(prev)) return prev;
            const target = prev.find((c) => c.id === conversationId);
            if (!target) return prev;
            const updated: ChatConversationItem = {
              ...target,
              lastMessage: message,
              updatedAt: message.createdAt,
            };
            return [updated, ...prev.filter((c) => c.id !== conversationId)];
          }
        );
      }
    },
  });
}

export interface DeleteMessageVariables {
  conversationId: string;
  messageId: string;
}

export function useDeleteMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageId }: DeleteMessageVariables) =>
      chatService.deleteMessage(messageId),
    onMutate: async ({ conversationId, messageId }) => {
      const msgKey = getChatMessagesQueryKey(conversationId);
      const prevMessages =
        queryClient.getQueryData<ChatMessagesPageResult>(msgKey);
      const prevConversations = queryClient.getQueriesData<
        ChatConversationItem[]
      >({ queryKey: CONVERSATIONS_QUERY_KEY });

      markMessageDeletedInCache(queryClient, conversationId, messageId);
      return { prevMessages, prevConversations };
    },
    onError: (_err, { conversationId }, context) => {
      if (context?.prevMessages) {
        queryClient.setQueryData(
          getChatMessagesQueryKey(conversationId),
          context.prevMessages
        );
      }
      context?.prevConversations?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSuccess: (_data, { conversationId }) => {
      queryClient.invalidateQueries({
        queryKey: getChatMediaQueryKey(conversationId),
      });
    },
  });
}

export function useDeleteMessageForMeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageId }: DeleteMessageVariables) =>
      chatService.deleteMessageForMe(messageId),
    onMutate: async ({ conversationId, messageId }) => {
      const msgKey = getChatMessagesQueryKey(conversationId);
      const prevMessages =
        queryClient.getQueryData<ChatMessagesPageResult>(msgKey);
      const prevConversations = queryClient.getQueriesData<
        ChatConversationItem[]
      >({ queryKey: CONVERSATIONS_QUERY_KEY });

      const wasLast = removeMessageForMeInCache(
        queryClient,
        conversationId,
        messageId
      );
      return { prevMessages, prevConversations, wasLast };
    },
    onError: (_err, { conversationId }, context) => {
      if (context?.prevMessages) {
        queryClient.setQueryData(
          getChatMessagesQueryKey(conversationId),
          context.prevMessages
        );
      }
      context?.prevConversations?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSuccess: (_data, { conversationId }, context) => {
      queryClient.invalidateQueries({
        queryKey: getChatMediaQueryKey(conversationId),
      });
      if (context?.wasLast) {
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      }
    },
  });
}
