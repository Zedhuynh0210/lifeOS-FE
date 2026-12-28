"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import { getNotificationSocket } from "@/lib/socket";
import {
  emitChatJoinConversation,
  emitChatLeaveConversation,
  emitChatStopTyping,
  emitChatTyping,
} from "@/lib/social-socket-emitters";
import { prependOlderMessagesInCache } from "@/hooks/queries/social-cache-helpers";
import {
  useChatMessagesQuery,
  useDeleteMessageForMeMutation,
  useDeleteMessageMutation,
  useMarkConversationReadMutation,
} from "@/hooks/queries/use-chat-query";
import { useMySubscriptionQuery } from "@/hooks/queries/use-payment-query";
import { useChatSend } from "@/hooks/chat/use-chat-send";
import { useConversationTypingUsers } from "@/hooks/use-social-realtime-store";
import { chatService } from "@/services/chat";
import { upgradeModalStore } from "@/store/upgrade-modal-store";
import type { ChatLightboxItem } from "@/types/chat-media";
import type { ChatConversationItem, ChatMessageItem } from "@/types/social";

const TYPING_IDLE_MS = 2000;
export const MAX_CHAT_FILES = 5;

export function useChatWindow(
  conversation: ChatConversationItem | null,
  currentUserId?: string
) {
  const conversationId = conversation?.id ?? null;
  const queryClient = useQueryClient();

  const [prevConvId, setPrevConvId] = useState(conversationId);
  const [draft, setDraft] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [replyingTo, setReplyingTo] = useState<ChatMessageItem | null>(null);
  const [lightboxItem, setLightboxItem] = useState<ChatLightboxItem | null>(null);
  const [isMediaPanelOpen, setIsMediaPanelOpen] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [openMenuMessageId, setOpenMenuMessageId] = useState<string | null>(null);

  if (conversationId !== prevConvId) {
    setPrevConvId(conversationId);
    setDraft("");
    setSelectedFiles([]);
    setReplyingTo(null);
    setLightboxItem(null);
    setIsLoadingOlder(false);
    setOpenMenuMessageId(null);
  }

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const isTypingRef = useRef(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMarkedMsgIdRef = useRef<string | null>(null);
  const prevScrollSnapshotRef = useRef<{ height: number; top: number } | null>(null);

  const messagesQuery = useChatMessagesQuery(conversationId, Boolean(conversationId));
  const subscriptionQuery = useMySubscriptionQuery(Boolean(currentUserId));
  const planFileLimit = subscriptionQuery.data?.limits.maxChatFilesPerMessage;
  const maxChatFiles =
    typeof planFileLimit === "number" && planFileLimit > 0
      ? Math.min(planFileLimit, MAX_CHAT_FILES)
      : MAX_CHAT_FILES;
  const markReadMutation = useMarkConversationReadMutation();
  const deleteMessageMutation = useDeleteMessageMutation();
  const deleteForMeMutation = useDeleteMessageForMeMutation();
  const { sendOptimisticMessage, retryFailedMessage } = useChatSend({
    conversationId,
    currentUserId,
  });
  const typingUsers = useConversationTypingUsers(conversationId);

  const messages = useMemo(() => messagesQuery.data?.messages ?? [], [messagesQuery.data]);
  const pagination = messagesQuery.data?.pagination ?? { hasMore: false, nextCursor: null };

  const stopTypingNow = useCallback((targetId: string | null) => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (isTypingRef.current && targetId) {
      isTypingRef.current = false;
      emitChatStopTyping(targetId);
    }
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    emitChatJoinConversation(conversationId);
    const socket = getNotificationSocket();
    const handleReconnect = () => emitChatJoinConversation(conversationId);
    socket?.on("connect", handleReconnect);
    return () => {
      stopTypingNow(conversationId);
      socket?.off("connect", handleReconnect);
      emitChatLeaveConversation(conversationId);
    };
  }, [conversationId, stopTypingNow]);

  const markReadMutate = markReadMutation.mutate;
  const lastMessage = messages[messages.length - 1];
  const lastMsgId = lastMessage?.id ?? null;
  const lastMsgSenderId = lastMessage?.senderId ?? null;
  const convUnreadCount = conversation?.unreadCount ?? 0;

  useEffect(() => {
    if (!conversationId) return;
    lastMarkedMsgIdRef.current = null;
    markReadMutate(conversationId);
  }, [conversationId, markReadMutate]);

  useEffect(() => {
    if (!conversationId || !lastMsgId) return;
    const isFromOther = Boolean(lastMsgSenderId) && lastMsgSenderId !== currentUserId;
    if ((isFromOther || convUnreadCount > 0) && lastMarkedMsgIdRef.current !== lastMsgId) {
      lastMarkedMsgIdRef.current = lastMsgId;
      markReadMutate(conversationId);
    }
  }, [conversationId, lastMsgId, lastMsgSenderId, currentUserId, convUnreadCount, markReadMutate]);

  const firstMsgId = messages[0]?.id ?? null;
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (prevScrollSnapshotRef.current) {
      const { height, top } = prevScrollSnapshotRef.current;
      prevScrollSnapshotRef.current = null;
      el.scrollTop = el.scrollHeight - height + top;
      return;
    }
    if (isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [conversationId, messages.length, firstMsgId, lastMsgId]);

  const loadOlderMessages = useCallback(async () => {
    if (!conversationId || !pagination.hasMore || !pagination.nextCursor || isLoadingOlder) {
      return;
    }
    const el = scrollContainerRef.current;
    if (el) {
      prevScrollSnapshotRef.current = { height: el.scrollHeight, top: el.scrollTop };
    }
    setIsLoadingOlder(true);
    try {
      const older = await chatService.getMessages(conversationId, {
        before: pagination.nextCursor,
        limit: 30,
      });
      prependOlderMessagesInCache(queryClient, conversationId, older);
    } catch (err: unknown) {
      prevScrollSnapshotRef.current = null;
      toast.error(getApiErrorMessage(err, "Failed to load older messages"));
    } finally {
      setIsLoadingOlder(false);
    }
  }, [conversationId, pagination.hasMore, pagination.nextCursor, isLoadingOlder, queryClient]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (el.scrollTop <= 60 && pagination.hasMore && !isLoadingOlder) {
      void loadOlderMessages();
    }
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (!conversationId) return;
    if (!val.trim()) {
      stopTypingNow(conversationId);
      return;
    }
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emitChatTyping(conversationId);
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => stopTypingNow(conversationId), TYPING_IDLE_MS);
  };

  const handleAddFiles = (incoming: File[]) => {
    if (!incoming.length) return;
    setSelectedFiles((prev) => {
      const combined = [...prev, ...incoming];
      if (combined.length > maxChatFiles) {
        if (maxChatFiles < MAX_CHAT_FILES) {
          const tier = subscriptionQuery.data?.tier ?? "FREE";
          upgradeModalStore.open({
            code: "PLAN_LIMIT_REACHED",
            message: `Your ${tier} plan allows up to ${maxChatFiles} file${maxChatFiles === 1 ? "" : "s"} per message. Upgrade to Plus or Pro to send up to ${MAX_CHAT_FILES} files at once.`,
            requiredTier: "PLUS",
            currentTier: tier,
            limit: maxChatFiles,
            currentUsage: combined.length,
          });
        } else {
          toast.warning(`Maximum ${maxChatFiles} files per message.`);
        }
        return combined.slice(0, maxChatFiles);
      }
      return combined;
    });
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSend = () => {
    if (!conversationId || (!draft.trim() && selectedFiles.length === 0)) return;
    stopTypingNow(conversationId);
    isNearBottomRef.current = true;
    const sent = sendOptimisticMessage({
      content: draft,
      files: selectedFiles,
      replyingTo,
    });
    if (sent) {
      setDraft("");
      setSelectedFiles([]);
      setReplyingTo(null);
    }
  };

  const handleRecallMessage = (messageId: string) => {
    if (!conversationId) return;
    if (replyingTo?.id === messageId) setReplyingTo(null);
    deleteMessageMutation.mutate(
      { conversationId, messageId },
      { onError: (err: unknown) => toast.error(getApiErrorMessage(err, "Failed to recall message")) }
    );
  };

  const handleDeleteMessageForMe = (messageId: string) => {
    if (!conversationId) return;
    if (replyingTo?.id === messageId) setReplyingTo(null);
    deleteForMeMutation.mutate(
      { conversationId, messageId },
      { onError: (err: unknown) => toast.error(getApiErrorMessage(err, "Failed to delete message for you")) }
    );
  };

  const lastOwnSeenMessageId = useMemo(() => {
    if (!currentUserId) return null;
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (
        m.senderId === currentUserId &&
        !m.isDeleted &&
        m.readBy.some((r) => r.userId !== currentUserId)
      ) {
        return m.id;
      }
    }
    return null;
  }, [messages, currentUserId]);

  return {
    messages,
    pagination,
    isLoadingMessages: messagesQuery.isLoading && messagesQuery.fetchStatus !== "idle",
    isLoadingOlder,
    scrollContainerRef,
    handleScroll,
    loadOlderMessages,
    draft,
    handleDraftChange,
    selectedFiles,
    maxChatFiles,
    handleAddFiles,
    handleRemoveFile,
    replyingTo,
    setReplyingTo,
    lightboxItem,
    setLightboxItem,
    isMediaPanelOpen,
    toggleMediaPanel: () => setIsMediaPanelOpen((prev) => !prev),
    closeMediaPanel: () => setIsMediaPanelOpen(false),
    typingUsers,
    isSending: false,
    openMenuMessageId,
    setOpenMenuMessageId,
    lastOwnSeenMessageId,
    handleSend,
    handleRetryMessage: retryFailedMessage,
    handleRecallMessage,
    handleDeleteMessageForMe,
  };
}
