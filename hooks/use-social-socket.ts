"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import {
  CONVERSATIONS_QUERY_KEY,
  FRIEND_REQUESTS_QUERY_KEY,
  FRIENDS_QUERY_KEY,
  getChatMediaQueryKey,
} from "@/hooks/queries/social-query-keys";
import {
  mapApiChatMessage,
  mapApiConversation,
  mapApiFriendshipToFriend,
  mapApiSocialUser,
} from "@/services/social-mappers";
import {
  appendUniqueMessageInCache,
  markConversationReadInCache,
  markMessageDeletedInCache,
  prependConversationInCache,
  removeFriendFromCache,
  removeMessageForMeInCache,
  updateConversationOnMessageInCache,
  updatePresenceInSocialCaches,
  upsertFriendInCache,
} from "@/hooks/queries/social-cache-helpers";
import { socialRealtimeStore } from "@/store/social-realtime-store";
import type {
  ChatConversationNewPayload,
  ChatConversationUpdatedPayload,
  ChatMessageDeletedPayload,
  ChatMessageNewPayload,
  ChatMessageReadPayload,
  ChatTypingPayload,
  FriendRemovedPayload,
  FriendRequestAcceptedPayload,
  FriendRequestNewPayload,
  PresenceUpdatePayload,
} from "@/types/social";

const TYPING_TIMEOUT_MS = 6000;

export function useSocialSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { user } = useAuthStore();
  const typingTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  useEffect(() => {
    const token = getAuthToken();
    const typingTimers = typingTimersRef.current;

    if (!token) {
      typingTimers.forEach((timer) => clearTimeout(timer));
      typingTimers.clear();
      socialRealtimeStore.clear();
      return;
    }

    const socket = connectNotificationSocket(token);
    const currentUserId = user?._id;

    const clearTypingTimer = (key: string) => {
      const existing = typingTimers.get(key);
      if (existing) {
        clearTimeout(existing);
        typingTimers.delete(key);
      }
    };

    const handlePresenceUpdate = (payload?: PresenceUpdatePayload) => {
      if (!payload?.userId || typeof payload.isOnline !== "boolean") return;
      const uid = String(payload.userId);
      socialRealtimeStore.setUserPresence(
        uid,
        payload.isOnline,
        payload.timestamp
      );
      updatePresenceInSocialCaches(
        queryClient,
        uid,
        payload.isOnline,
        payload.timestamp
      );
    };

    const handleFriendRequestNew = (payload?: FriendRequestNewPayload) => {
      socialRealtimeStore.incrementPendingFriendRequestCount(1);
      const sender = mapApiSocialUser(
        payload?.requester ??
          payload?.sender ??
          payload?.from ??
          payload?.friendship?.requester ??
          payload?.request?.requester
      );
      toast.info("New friend request", {
        description: sender?.name
          ? `${sender.name} sent you a friend request.`
          : payload?.message || "Someone sent you a friend request.",
      });
      queryClient.invalidateQueries({ queryKey: FRIEND_REQUESTS_QUERY_KEY });
    };

    const handleFriendRequestAccepted = (
      payload?: FriendRequestAcceptedPayload
    ) => {
      const friend = mapApiFriendshipToFriend(
        payload?.friendship ??
          (payload?.friend || payload?.user
            ? { friend: payload.friend ?? payload.user }
            : undefined),
        currentUserId,
        payload?.conversationId
      );

      if (friend) {
        upsertFriendInCache(queryClient, friend);
        toast.success("Friend request accepted", {
          description: `You and ${friend.user.name} are now friends. Chat unlocked!`,
        });
      } else {
        toast.success("Friend request accepted", {
          description: "New friend added and chat unlocked.",
        });
      }

      if (payload?.conversation) {
        const mappedConv = mapApiConversation(payload.conversation);
        if (mappedConv) prependConversationInCache(queryClient, mappedConv);
      }

      queryClient.invalidateQueries({ queryKey: FRIENDS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: FRIEND_REQUESTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    };

    const handleFriendRemoved = (payload?: FriendRemovedPayload) => {
      removeFriendFromCache(queryClient, payload);
      queryClient.invalidateQueries({ queryKey: FRIENDS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    };

    const handleConversationNew = (payload?: ChatConversationNewPayload) => {
      const rawConv = payload?.conversation ?? payload;
      const mapped = mapApiConversation(rawConv);
      if (mapped) {
        prependConversationInCache(queryClient, mapped);
      } else {
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      }
    };

    const handleConversationUpdated = (
      payload?: ChatConversationUpdatedPayload
    ) => {
      if (!payload?.conversationId) return;
      const activeId = socialRealtimeStore.getActiveConversationId();
      const found = updateConversationOnMessageInCache(
        queryClient,
        payload,
        activeId,
        currentUserId
      );
      if (!found) {
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      }
    };

    const handleMessageNew = (payload?: ChatMessageNewPayload) => {
      const rawMsg = payload?.message
        ? {
            ...payload.message,
            clientTempId:
              payload.message.clientTempId ?? payload.clientTempId,
          }
        : payload;
      const mapped = mapApiChatMessage(rawMsg, payload?.conversationId);
      if (!mapped) return;

      appendUniqueMessageInCache(queryClient, mapped);

      if (mapped.messageType === "SYSTEM") {
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      }

      const hasMediaOrLink =
        Boolean(mapped.attachments && mapped.attachments.length > 0) ||
        /https?:\/\/[^\s]+/i.test(mapped.content || "");
      if (hasMediaOrLink) {
        queryClient.invalidateQueries({
          queryKey: getChatMediaQueryKey(mapped.conversationId),
        });
      }

      const typingKey = `${mapped.conversationId}:${mapped.senderId}`;
      clearTypingTimer(typingKey);
      socialRealtimeStore.removeTypingUser(
        mapped.conversationId,
        mapped.senderId
      );
    };

    const handleTyping = (payload?: ChatTypingPayload) => {
      if (!payload?.conversationId || !payload.userId) return;
      if (currentUserId && payload.userId === currentUserId) return;

      const userName =
        payload.userName || payload.name || payload.user?.name || "Someone";
      socialRealtimeStore.setTypingUser(payload.conversationId, {
        userId: payload.userId,
        userName,
      });

      const key = `${payload.conversationId}:${payload.userId}`;
      clearTypingTimer(key);
      typingTimers.set(
        key,
        setTimeout(() => {
          typingTimers.delete(key);
          socialRealtimeStore.removeTypingUser(
            payload.conversationId,
            payload.userId
          );
        }, TYPING_TIMEOUT_MS)
      );
    };

    const handleStopTyping = (payload?: ChatTypingPayload) => {
      if (!payload?.conversationId || !payload.userId) return;
      clearTypingTimer(`${payload.conversationId}:${payload.userId}`);
      socialRealtimeStore.removeTypingUser(payload.conversationId, payload.userId);
    };

    const handleMessageRead = (payload?: ChatMessageReadPayload) => {
      if (!payload?.conversationId || !payload.userId) return;
      markConversationReadInCache(
        queryClient,
        payload.conversationId,
        payload.userId,
        payload.readAt || new Date().toISOString(),
        currentUserId
      );
    };

    const handleMessageDeleted = (payload?: ChatMessageDeletedPayload) => {
      if (!payload?.conversationId || !payload.messageId) return;
      markMessageDeletedInCache(queryClient, payload.conversationId, payload.messageId);
      queryClient.invalidateQueries({ queryKey: getChatMediaQueryKey(payload.conversationId) });
    };

    const handleMessageDeletedForMe = (payload?: ChatMessageDeletedPayload) => {
      if (!payload?.conversationId || !payload.messageId) return;
      const wasLast = removeMessageForMeInCache(queryClient, payload.conversationId, payload.messageId);
      queryClient.invalidateQueries({ queryKey: getChatMediaQueryKey(payload.conversationId) });
      if (wasLast) queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    };

    socket.on("presence:update", handlePresenceUpdate);
    socket.on("friend:request:new", handleFriendRequestNew);
    socket.on("friend:request:accepted", handleFriendRequestAccepted);
    socket.on("friend:removed", handleFriendRemoved);
    socket.on("chat:conversation:new", handleConversationNew);
    socket.on("chat:conversation:updated", handleConversationUpdated);
    socket.on("chat:message:new", handleMessageNew);
    socket.on("chat:typing", handleTyping);
    socket.on("chat:stop_typing", handleStopTyping);
    socket.on("chat:message:read", handleMessageRead);
    socket.on("chat:message:deleted", handleMessageDeleted);
    socket.on("chat:message:deleted_for_me", handleMessageDeletedForMe);

    return () => {
      typingTimers.forEach((timer) => clearTimeout(timer));
      typingTimers.clear();
      socket.off("presence:update", handlePresenceUpdate);
      socket.off("friend:request:new", handleFriendRequestNew);
      socket.off("friend:request:accepted", handleFriendRequestAccepted);
      socket.off("friend:removed", handleFriendRemoved);
      socket.off("chat:conversation:new", handleConversationNew);
      socket.off("chat:conversation:updated", handleConversationUpdated);
      socket.off("chat:message:new", handleMessageNew);
      socket.off("chat:typing", handleTyping);
      socket.off("chat:stop_typing", handleStopTyping);
      socket.off("chat:message:read", handleMessageRead);
      socket.off("chat:message:deleted", handleMessageDeleted);
      socket.off("chat:message:deleted_for_me", handleMessageDeletedForMe);
    };
  }, [queryClient, pathname, user?._id]);
}
