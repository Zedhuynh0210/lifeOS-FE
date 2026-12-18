"use client";

import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  emitChatMessageSend,
  isChatSocketConnected,
} from "@/lib/social-socket-emitters";
import {
  appendUniqueMessageInCache,
  bumpConversationLastMessageInCache,
  updateOptimisticMessageStatusInCache,
} from "@/hooks/queries/social-cache-helpers";
import { chatService } from "@/services/chat";
import { mapApiChatMessage } from "@/services/social-mappers";
import type {
  ChatMessageItem,
  ChatMessageType,
  SendChatMessagePayload,
} from "@/types/social";

interface UseChatSendParams {
  conversationId: string | null;
  currentUserId?: string;
}

function generateClientTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function useChatSend({
  conversationId,
  currentUserId,
}: UseChatSendParams) {
  const queryClient = useQueryClient();
  const blobUrlsRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const map = blobUrlsRef.current;
    return () => {
      map.forEach((url) => URL.revokeObjectURL(url));
      map.clear();
    };
  }, []);

  const revokeBlob = useCallback((tempId: string) => {
    const url = blobUrlsRef.current.get(tempId);
    if (url) {
      URL.revokeObjectURL(url);
      blobUrlsRef.current.delete(tempId);
    }
  }, []);

  const dispatchMessage = useCallback(
    async (
      targetConvId: string,
      clientTempId: string,
      payload: SendChatMessagePayload
    ) => {
      try {
        let confirmed: ChatMessageItem | null = null;

        if (!payload.file && isChatSocketConnected()) {
          const ack = await emitChatMessageSend({
            conversationId: targetConvId,
            content: (payload.content || "").trim(),
            replyTo: payload.replyTo ?? null,
            clientTempId,
          });

          if (ack?.success === false) {
            throw new Error(ack.message || "Failed to send message");
          }

          if (ack?.data) {
            confirmed = mapApiChatMessage(
              { ...ack.data, clientTempId: ack.data.clientTempId || clientTempId },
              targetConvId
            );
          }
        } else {
          const restMsg = await chatService.sendMessage(targetConvId, {
            ...payload,
            clientTempId,
          });
          if (restMsg) {
            confirmed = {
              ...restMsg,
              clientTempId: restMsg.clientTempId || clientTempId,
            };
          }
        }

        if (confirmed) {
          revokeBlob(clientTempId);
          appendUniqueMessageInCache(queryClient, confirmed);
          bumpConversationLastMessageInCache(queryClient, targetConvId, confirmed);
        }
      } catch (err: unknown) {
        updateOptimisticMessageStatusInCache(
          queryClient,
          targetConvId,
          clientTempId,
          { pending: false, failed: true }
        );
        toast.error(getApiErrorMessage(err, "Failed to send message"));
      }
    },
    [queryClient, revokeBlob]
  );

  const sendOptimisticMessage = useCallback(
    (params: {
      content: string;
      file: File | null;
      replyingTo: ChatMessageItem | null;
    }) => {
      if (!conversationId) return false;
      const trimmed = params.content.trim();
      if (!trimmed && !params.file) return false;

      const clientTempId = generateClientTempId();
      const isImage = Boolean(params.file?.type.startsWith("image/"));
      const messageType: ChatMessageType = params.file
        ? isImage
          ? "IMAGE"
          : "FILE"
        : "TEXT";

      let tempFileUrl: string | undefined;
      if (params.file && isImage) {
        tempFileUrl = URL.createObjectURL(params.file);
        blobUrlsRef.current.set(clientTempId, tempFileUrl);
      }

      const retryPayload: SendChatMessagePayload = {
        content: trimmed || undefined,
        file: params.file,
        replyTo: params.replyingTo?.id ?? null,
        clientTempId,
      };

      const optimistic: ChatMessageItem = {
        id: clientTempId,
        _id: clientTempId,
        clientTempId,
        conversationId,
        senderId: currentUserId || "",
        content: trimmed,
        type: messageType,
        messageType,
        fileUrl: tempFileUrl,
        fileName: params.file?.name,
        fileSize: params.file?.size,
        fileType: params.file?.type,
        attachments: params.file
          ? [
              {
                url: tempFileUrl || "",
                filename: params.file.name,
                mimetype: params.file.type,
                size: params.file.size,
              },
            ]
          : undefined,
        replyTo: params.replyingTo
          ? {
              id: params.replyingTo.id,
              senderName: params.replyingTo.sender?.name,
              messageType: params.replyingTo.messageType,
              content:
                params.replyingTo.content ||
                params.replyingTo.fileName ||
                `[${params.replyingTo.messageType}]`,
            }
          : null,
        readBy: [],
        isDeleted: false,
        pending: true,
        failed: false,
        retryPayload,
        createdAt: new Date().toISOString(),
      };

      // Instant 0ms optimistic render
      appendUniqueMessageInCache(queryClient, optimistic);
      bumpConversationLastMessageInCache(queryClient, conversationId, optimistic);
      void dispatchMessage(conversationId, clientTempId, retryPayload);
      return true;
    },
    [conversationId, currentUserId, queryClient, dispatchMessage]
  );

  const retryFailedMessage = useCallback(
    (message: ChatMessageItem) => {
      if (!conversationId || !message.retryPayload) return;
      const tempId = message.clientTempId || message.id;
      updateOptimisticMessageStatusInCache(queryClient, conversationId, tempId, {
        pending: true,
        failed: false,
      });
      void dispatchMessage(conversationId, tempId, message.retryPayload);
    },
    [conversationId, queryClient, dispatchMessage]
  );

  return {
    sendOptimisticMessage,
    retryFailedMessage,
  };
}
