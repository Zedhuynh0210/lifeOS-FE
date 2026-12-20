import apiClient from "@/lib/axios";
import { fetchConversationMedia } from "@/services/chat-media";
import { mapApiChatMessage, mapApiConversation } from "@/services/social-mappers";
import type {
  ApiChatConversation,
  ApiChatMessage,
  ChatConversationItem,
  ChatMessageItem,
  ChatMessagesPageResult,
  CreateGroupConversationPayload,
  SendChatMessagePayload,
} from "@/types/social";

interface ConversationsEnvelope {
  success?: boolean;
  message?: string;
  data?: ApiChatConversation[];
}

interface ConversationEnvelope {
  success?: boolean;
  message?: string;
  data?: ApiChatConversation;
}

interface MessagesEnvelope {
  success?: boolean;
  message?: string;
  data?: ApiChatMessage[];
  pagination?: {
    hasMore?: boolean;
    nextCursor?: string | null;
  };
}

interface MessageEnvelope {
  success?: boolean;
  message?: string;
  data?: ApiChatMessage;
}

export const chatService = {
  async getConversations(): Promise<ChatConversationItem[]> {
    const response = await apiClient.get<
      ConversationsEnvelope | ApiChatConversation[]
    >("chat/conversations");
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to fetch conversations");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    return rawList
      .map(mapApiConversation)
      .filter((item): item is ChatConversationItem => Boolean(item))
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  },

  async createGroupConversation(
    payload: CreateGroupConversationPayload
  ): Promise<ChatConversationItem | null> {
    const body = {
      name: payload.name.trim(),
      participantIds: payload.participantIds,
    };
    const response = await apiClient.post<
      ConversationEnvelope | ApiChatConversation
    >("chat/conversations/group", body);
    const resData = response.data;

    if (resData && "success" in resData && resData.success === false) {
      throw new Error(resData.message || "Failed to create group chat");
    }

    const raw =
      resData && "data" in resData
        ? resData.data
        : (resData as ApiChatConversation);
    return mapApiConversation(raw);
  },

  async addGroupMembers(
    conversationId: string,
    participantIds: string[]
  ): Promise<ChatConversationItem | null> {
    const response = await apiClient.post<
      ConversationEnvelope | ApiChatConversation
    >(
      `chat/conversations/${encodeURIComponent(conversationId)}/members`,
      { participantIds }
    );
    const resData = response.data;
    if (resData && "success" in resData && resData.success === false) {
      throw new Error(resData.message || "Failed to add group members");
    }

    const raw =
      resData && "data" in resData
        ? resData.data
        : (resData as ApiChatConversation);
    return mapApiConversation(raw);
  },

  async removeGroupMember(
    conversationId: string,
    userId: string
  ): Promise<ChatConversationItem | null> {
    const response = await apiClient.delete<
      ConversationEnvelope | ApiChatConversation
    >(
      `chat/conversations/${encodeURIComponent(conversationId)}/members/${encodeURIComponent(userId)}`
    );
    const resData = response.data;
    if (resData && "success" in resData && resData.success === false) {
      throw new Error(resData.message || "Failed to update group members");
    }

    const raw =
      resData && "data" in resData
        ? resData.data
        : (resData as ApiChatConversation);
    return raw ? mapApiConversation(raw) : null;
  },

  async disbandGroupConversation(conversationId: string): Promise<void> {
    const response = await apiClient.delete<{
      success?: boolean;
      message?: string;
    }>(`chat/conversations/${encodeURIComponent(conversationId)}`);
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to disband group");
    }
  },

  async getMessages(
    conversationId: string,
    params?: { before?: string | null; limit?: number }
  ): Promise<ChatMessagesPageResult> {
    const queryParams: Record<string, string | number> = {
      limit: params?.limit ?? 30,
    };
    if (params?.before) queryParams.before = params.before;

    const response = await apiClient.get<MessagesEnvelope | ApiChatMessage[]>(
      `chat/conversations/${encodeURIComponent(conversationId)}/messages`,
      { params: queryParams }
    );
    const payload = response.data;

    if (
      payload &&
      !Array.isArray(payload) &&
      typeof payload === "object" &&
      payload.success === false
    ) {
      throw new Error(payload.message || "Failed to load messages");
    }

    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const messages = rawList
      .map((item) => mapApiChatMessage(item, conversationId))
      .filter((item): item is ChatMessageItem => Boolean(item));

    const rawPag =
      !Array.isArray(payload) && payload?.pagination
        ? payload.pagination
        : undefined;

    return {
      messages,
      pagination: {
        hasMore: Boolean(rawPag?.hasMore),
        nextCursor: rawPag?.nextCursor ?? null,
      },
    };
  },

  async markConversationRead(conversationId: string): Promise<void> {
    const response = await apiClient.patch<{
      success?: boolean;
      message?: string;
    }>(`chat/conversations/${encodeURIComponent(conversationId)}/read`);
    if (response.data?.success === false) {
      throw new Error(
        response.data.message || "Failed to mark conversation as read"
      );
    }
  },

  async sendMessage(
    conversationId: string,
    payload: SendChatMessagePayload
  ): Promise<ChatMessageItem | null> {
    const endpoint = `chat/conversations/${encodeURIComponent(conversationId)}/messages`;

    let response;
    const files = payload.files?.slice(0, 5) ?? [];
    if (files.length > 0) {
      const formData = new FormData();
      for (const file of files) {
        formData.append("files", file);
      }
      if (payload.content?.trim()) {
        formData.append("content", payload.content.trim());
      }
      if (payload.replyTo) {
        formData.append("replyTo", payload.replyTo);
      }
      if (payload.clientTempId) {
        formData.append("clientTempId", payload.clientTempId);
      }
      response = await apiClient.post<MessageEnvelope | ApiChatMessage>(
        endpoint,
        formData
      );
    } else {
      const body: {
        content: string;
        replyTo?: string;
        clientTempId?: string;
      } = {
        content: (payload.content || "").trim(),
        ...(payload.replyTo ? { replyTo: payload.replyTo } : {}),
        ...(payload.clientTempId
          ? { clientTempId: payload.clientTempId }
          : {}),
      };
      response = await apiClient.post<MessageEnvelope | ApiChatMessage>(
        endpoint,
        body
      );
    }

    const resData = response.data;
    if (resData && "success" in resData && resData.success === false) {
      throw new Error(resData.message || "Failed to send message");
    }

    const raw =
      resData && "data" in resData ? resData.data : (resData as ApiChatMessage);
    return mapApiChatMessage(raw, conversationId);
  },

  async deleteMessage(messageId: string): Promise<void> {
    const response = await apiClient.delete<{
      success?: boolean;
      message?: string;
    }>(`chat/messages/${encodeURIComponent(messageId)}`);
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to recall message");
    }
  },

  async deleteMessageForMe(messageId: string): Promise<void> {
    const response = await apiClient.delete<{
      success?: boolean;
      message?: string;
    }>(`chat/messages/${encodeURIComponent(messageId)}/for-me`);
    if (response.data?.success === false) {
      throw new Error(
        response.data.message || "Failed to delete message for you"
      );
    }
  },

  getConversationMedia: fetchConversationMedia,
};
