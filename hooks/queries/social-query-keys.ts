export const FRIENDS_QUERY_KEY = ["friends"] as const;
export const FRIEND_REQUESTS_QUERY_KEY = ["friend-requests"] as const;
export const FRIEND_SEARCH_QUERY_KEY = ["friend-search"] as const;
export const CONVERSATIONS_QUERY_KEY = ["chat-conversations"] as const;
export const CHAT_MESSAGES_QUERY_KEY = ["chat-messages"] as const;
export const CHAT_MEDIA_QUERY_KEY = ["chat-media"] as const;

export const getChatMessagesQueryKey = (conversationId: string) =>
  [...CHAT_MESSAGES_QUERY_KEY, conversationId] as const;

export const getChatMediaQueryKey = (conversationId: string, type?: string) =>
  type
    ? ([...CHAT_MEDIA_QUERY_KEY, conversationId, type] as const)
    : ([...CHAT_MEDIA_QUERY_KEY, conversationId] as const);

export const DELETED_MESSAGE_PLACEHOLDER = "The message has been recalled";
