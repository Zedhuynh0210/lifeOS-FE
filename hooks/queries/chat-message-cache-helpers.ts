import type { QueryClient } from "@tanstack/react-query";
import {
  CONVERSATIONS_QUERY_KEY,
  DELETED_MESSAGE_PLACEHOLDER,
  getChatMessagesQueryKey,
} from "@/hooks/queries/social-query-keys";
import type {
  ChatConversationItem,
  ChatMessageItem,
  ChatMessagesPageResult,
} from "@/types/social";

export function resetConversationUnreadInCache(
  queryClient: QueryClient,
  conversationId: string
) {
  queryClient.setQueriesData<ChatConversationItem[]>(
    { queryKey: CONVERSATIONS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      return prev.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      );
    }
  );
}

export function markConversationReadInCache(
  queryClient: QueryClient,
  conversationId: string,
  userId: string,
  readAt: string,
  currentUserId?: string
) {
  queryClient.setQueryData<ChatMessagesPageResult>(
    getChatMessagesQueryKey(conversationId),
    (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: prev.messages.map((msg) => {
          if (msg.readBy.some((r) => r.userId === userId)) return msg;
          return { ...msg, readBy: [...msg.readBy, { userId, readAt }] };
        }),
      };
    }
  );

  if (currentUserId && userId === currentUserId) {
    resetConversationUnreadInCache(queryClient, conversationId);
  }
}

export function markMessageDeletedInCache(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string
) {
  queryClient.setQueryData<ChatMessagesPageResult>(
    getChatMessagesQueryKey(conversationId),
    (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === messageId || msg._id === messageId
            ? {
                ...msg,
                isDeleted: true,
                content: DELETED_MESSAGE_PLACEHOLDER,
                fileUrl: undefined,
                fileName: undefined,
                fileSize: undefined,
                attachments: undefined,
              }
            : msg
        ),
      };
    }
  );

  queryClient.setQueriesData<ChatConversationItem[]>(
    { queryKey: CONVERSATIONS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      return prev.map((conv) => {
        if (
          conv.id !== conversationId ||
          !conv.lastMessage ||
          (conv.lastMessage.id !== messageId &&
            conv.lastMessage._id !== messageId)
        ) {
          return conv;
        }
        return {
          ...conv,
          lastMessage: {
            ...conv.lastMessage,
            isDeleted: true,
            content: DELETED_MESSAGE_PLACEHOLDER,
            fileUrl: undefined,
            fileName: undefined,
            attachments: undefined,
          },
        };
      });
    }
  );
}

export function removeMessageForMeInCache(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string
): boolean {
  let nextLastMessage: ChatMessageItem | null | undefined;

  queryClient.setQueryData<ChatMessagesPageResult>(
    getChatMessagesQueryKey(conversationId),
    (prev) => {
      if (!prev) return prev;
      const filtered = prev.messages.filter(
        (m) => m.id !== messageId && m._id !== messageId
      );
      if (filtered.length === prev.messages.length) return prev;
      nextLastMessage = filtered[filtered.length - 1] ?? null;
      return { ...prev, messages: filtered };
    }
  );

  let wasConversationLastMessage = false;
  queryClient.setQueriesData<ChatConversationItem[]>(
    { queryKey: CONVERSATIONS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      return prev.map((conv) => {
        if (
          conv.id !== conversationId ||
          !conv.lastMessage ||
          (conv.lastMessage.id !== messageId &&
            conv.lastMessage._id !== messageId)
        ) {
          return conv;
        }
        wasConversationLastMessage = true;
        return {
          ...conv,
          lastMessage: nextLastMessage ?? null,
          updatedAt: nextLastMessage?.createdAt || conv.updatedAt,
        };
      });
    }
  );

  return wasConversationLastMessage;
}
