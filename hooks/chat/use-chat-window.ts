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
import { useChatSend } from "@/hooks/chat/use-chat-send";
import { useConversationTypingUsers } from "@/hooks/use-social-realtime-store";
import { chatService } from "@/services/chat";
import type { ChatConversationItem, ChatMessageItem } from "@/types/social";

const TYPING_IDLE_MS = 2000;

export function useChatWindow(
  conversation: ChatConversationItem | null,
  currentUserId?: string
) {
  const conversationId = conversation?.id ?? null;
  const queryClient = useQueryClient();

  const [prevConvId, setPrevConvId] = useState(conversationId);
  const [draft, setDraft] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [replyingTo, setReplyingTo] = useState<ChatMessageItem | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [busyMessageId, setBusyMessageId] = useState<string | null>(null);
  const [openMenuMessageId, setOpenMenuMessageId] = useState<string | null>(null);

  if (conversationId !== prevConvId) {
    setPrevConvId(conversationId);
    setDraft("");
    setSelectedFile(null);
    setReplyingTo(null);
    setPreviewImageUrl(null);
    setIsLoadingOlder(false);
    setOpenMenuMessageId(null);
  }

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const isTypingRef = useRef(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMarkedMsgIdRef = useRef<string | null>(null);
  const prevScrollSnapshotRef = useRef<{
    height: number;
    top: number;
  } | null>(null);

  const messagesQuery = useChatMessagesQuery(conversationId, Boolean(conversationId));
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

  const filePreviewUrl = useMemo(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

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

  // Join / Leave Socket.IO room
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

  // Mark conversation as read on open & when receiving a new message from peer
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

  // Preserve scroll position on prepend, or auto-scroll to bottom on new messages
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
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isNearBottomRef.current = distanceFromBottom < 120;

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
    typingTimerRef.current = setTimeout(() => {
      stopTypingNow(conversationId);
    }, TYPING_IDLE_MS);
  };

  const handleSend = () => {
    if (!conversationId) return;
    if (!draft.trim() && !selectedFile) return;

    stopTypingNow(conversationId);
    isNearBottomRef.current = true;

    const sent = sendOptimisticMessage({
      content: draft,
      file: selectedFile,
      replyingTo,
    });
    if (sent) {
      setDraft("");
      setSelectedFile(null);
      setReplyingTo(null);
    }
  };

  const handleRecallMessage = async (messageId: string) => {
    if (!conversationId || busyMessageId) return;
    setBusyMessageId(messageId);
    try {
      await deleteMessageMutation.mutateAsync({ conversationId, messageId });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to recall message"));
    } finally {
      setBusyMessageId(null);
    }
  };

  const handleDeleteMessageForMe = async (messageId: string) => {
    if (!conversationId || busyMessageId) return;
    setBusyMessageId(messageId);
    try {
      await deleteForMeMutation.mutateAsync({ conversationId, messageId });
      if (replyingTo?.id === messageId) setReplyingTo(null);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to delete message for you"));
    } finally {
      setBusyMessageId(null);
    }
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
    isLoadingMessages:
      messagesQuery.isLoading && messagesQuery.fetchStatus !== "idle",
    isLoadingOlder,
    scrollContainerRef,
    handleScroll,
    loadOlderMessages,
    draft,
    handleDraftChange,
    selectedFile,
    filePreviewUrl,
    setSelectedFile,
    replyingTo,
    setReplyingTo,
    previewImageUrl,
    setPreviewImageUrl,
    typingUsers,
    isSending: false,
    busyMessageId,
    openMenuMessageId,
    setOpenMenuMessageId,
    lastOwnSeenMessageId,
    handleSend,
    handleRetryMessage: retryFailedMessage,
    handleRecallMessage,
    handleDeleteMessageForMe,
  };
}
