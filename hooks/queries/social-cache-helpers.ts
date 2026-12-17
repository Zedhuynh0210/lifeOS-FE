import type { QueryClient } from "@tanstack/react-query";
import {
  CONVERSATIONS_QUERY_KEY,
  getChatMessagesQueryKey,
} from "@/hooks/queries/social-query-keys";
import { mapApiChatMessage } from "@/services/social-mappers";
import type {
  ChatConversationItem,
  ChatConversationUpdatedPayload,
  ChatMessageItem,
  ChatMessagesPageResult,
} from "@/types/social";

export {
  removeFriendFromCache,
  updatePresenceInSocialCaches,
  upsertFriendInCache,
} from "@/hooks/queries/friend-cache-helpers";

export {
  markConversationReadInCache,
  markMessageDeletedInCache,
  removeMessageForMeInCache,
  resetConversationUnreadInCache,
} from "@/hooks/queries/chat-message-cache-helpers";

export function prependConversationInCache(
  queryClient: QueryClient,
  conversation: ChatConversationItem
) {
  queryClient.setQueriesData<ChatConversationItem[]>(
    { queryKey: CONVERSATIONS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      const withoutDup = prev.filter((c) => c.id !== conversation.id);
      return [conversation, ...withoutDup];
    }
  );
}

export function updateConversationOnMessageInCache(
  queryClient: QueryClient,
  payload: ChatConversationUpdatedPayload,
  activeConversationId: string | null,
  currentUserId?: string
): boolean {
  let foundInCache = false;
  const mappedMessage = payload.message
    ? mapApiChatMessage(payload.message, payload.conversationId)
    : payload.lastMessage && typeof payload.lastMessage === "object"
      ? mapApiChatMessage(payload.lastMessage, payload.conversationId)
      : null;
  const senderId = mappedMessage?.senderId || payload.senderId;
  const isFromSelf = Boolean(currentUserId && senderId === currentUserId);
  const isViewing = activeConversationId === payload.conversationId;

  queryClient.setQueriesData<ChatConversationItem[]>(
    { queryKey: CONVERSATIONS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      const target = prev.find((c) => c.id === payload.conversationId);
      if (!target) return prev;
      foundInCache = true;

      const updatedConv: ChatConversationItem = {
        ...target,
        lastMessage: mappedMessage ?? target.lastMessage,
        updatedAt:
          payload.updatedAt ||
          mappedMessage?.createdAt ||
          new Date().toISOString(),
        unreadCount:
          isViewing || isFromSelf ? target.unreadCount : target.unreadCount + 1,
      };

      return [
        updatedConv,
        ...prev.filter((c) => c.id !== payload.conversationId),
      ];
    }
  );

  return foundInCache;
}

export function appendUniqueMessageInCache(
  queryClient: QueryClient,
  message: ChatMessageItem
) {
  queryClient.setQueryData<ChatMessagesPageResult>(
    getChatMessagesQueryKey(message.conversationId),
    (prev) => {
      if (!prev) {
        if (message.pending) {
          return {
            messages: [message],
            pagination: { hasMore: false, nextCursor: null },
          };
        }
        return prev;
      }

      const tempMatchIdx = message.clientTempId
        ? prev.messages.findIndex(
            (m) =>
              m.clientTempId === message.clientTempId ||
              m.id === message.clientTempId
          )
        : -1;

      const realMatchIdx = prev.messages.findIndex(
        (m) =>
          !m.pending &&
          !m.failed &&
          (m.id === message.id || m._id === message._id)
      );

      if (realMatchIdx !== -1 && !message.pending) {
        if (tempMatchIdx !== -1 && tempMatchIdx !== realMatchIdx) {
          return { ...prev, messages: prev.messages.filter((_, i) => i !== tempMatchIdx) };
        }
        return prev;
      }

      if (tempMatchIdx !== -1) {
        const nextMessages = [...prev.messages];
        nextMessages[tempMatchIdx] = {
          ...message,
          pending: false,
          failed: false,
          retryPayload: undefined,
        };
        return { ...prev, messages: nextMessages };
      }

      if (prev.messages.some((m) => m.id === message.id || m._id === message._id)) {
        return prev;
      }

      return { ...prev, messages: [...prev.messages, message] };
    }
  );
}

export function updateOptimisticMessageStatusInCache(
  queryClient: QueryClient,
  conversationId: string,
  clientTempId: string,
  status: { pending: boolean; failed: boolean }
) {
  queryClient.setQueryData<ChatMessagesPageResult>(
    getChatMessagesQueryKey(conversationId),
    (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: prev.messages.map((m) =>
          m.clientTempId === clientTempId || m.id === clientTempId
            ? { ...m, pending: status.pending, failed: status.failed }
            : m
        ),
      };
    }
  );
}

export function bumpConversationLastMessageInCache(
  queryClient: QueryClient,
  conversationId: string,
  message: ChatMessageItem
) {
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

export function prependOlderMessagesInCache(
  queryClient: QueryClient,
  conversationId: string,
  older: ChatMessagesPageResult
) {
  queryClient.setQueryData<ChatMessagesPageResult>(
    getChatMessagesQueryKey(conversationId),
    (prev) => {
      if (!prev) return older;
      const existingIds = new Set(prev.messages.map((m) => m.id));
      const uniqueOlder = older.messages.filter((m) => !existingIds.has(m.id));
      return {
        messages: [...uniqueOlder, ...prev.messages],
        pagination: older.pagination,
      };
    }
  );
}
