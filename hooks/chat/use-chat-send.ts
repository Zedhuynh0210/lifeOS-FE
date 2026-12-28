"use client";

import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorCode, getApiErrorMessage } from "@/lib/axios";
import {
  emitChatMessageSend,
  isChatSocketConnected,
} from "@/lib/social-socket-emitters";
import { getChatMediaQueryKey } from "@/hooks/queries/social-query-keys";
import {
  appendUniqueMessageInCache,
  bumpConversationLastMessageInCache,
  updateOptimisticMessageStatusInCache,
} from "@/hooks/queries/social-cache-helpers";
import { chatService } from "@/services/chat";
import { mapApiChatMessage } from "@/services/social-mappers";
import type {
  ChatAttachmentItem,
  ChatMessageItem,
  ChatMessageType,
  SendChatMessagePayload,
} from "@/types/social";

interface UseChatSendParams {
  conversationId: string | null;
  currentUserId?: string;
}

const URL_REGEX = /https?:\/\/[^\s]+/i;

function generateClientTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function useChatSend({
  conversationId,
  currentUserId,
}: UseChatSendParams) {
  const queryClient = useQueryClient();
  const blobUrlsRef = useRef<Map<string, string[]>>(new Map());

  useEffect(() => {
    const map = blobUrlsRef.current;
    return () => {
      map.forEach((urls) => urls.forEach((u) => URL.revokeObjectURL(u)));
      map.clear();
    };
  }, []);

  const revokeBlobs = useCallback((tempId: string) => {
    const urls = blobUrlsRef.current.get(tempId);
    if (urls) {
      urls.forEach((u) => URL.revokeObjectURL(u));
      blobUrlsRef.current.delete(tempId);
    }
  }, []);

  const dispatchMessage = useCallback(
    async (
      targetConvId: string,
      clientTempId: string,
      payload: SendChatMessagePayload
    ) => {
      const hasFiles = Boolean(payload.files && payload.files.length > 0);
      try {
        let confirmed: ChatMessageItem | null = null;

        if (!hasFiles && isChatSocketConnected()) {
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
              {
                ...ack.data,
                clientTempId: ack.data.clientTempId || clientTempId,
              },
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
          revokeBlobs(clientTempId);
          appendUniqueMessageInCache(queryClient, confirmed);
          bumpConversationLastMessageInCache(queryClient, targetConvId, confirmed);

          if (hasFiles || URL_REGEX.test(confirmed.content || "")) {
            queryClient.invalidateQueries({
              queryKey: getChatMediaQueryKey(targetConvId),
            });
          }
        }
      } catch (err: unknown) {
        updateOptimisticMessageStatusInCache(
          queryClient,
          targetConvId,
          clientTempId,
          { pending: false, failed: true }
        );
        const code = getApiErrorCode(err);
        if (code !== "PLAN_LIMIT_REACHED" && code !== "UPGRADE_REQUIRED") {
          toast.error(getApiErrorMessage(err, "Failed to send message"));
        }
      }
    },
    [queryClient, revokeBlobs]
  );

  const sendOptimisticMessage = useCallback(
    (params: {
      content: string;
      files: File[];
      replyingTo: ChatMessageItem | null;
    }) => {
      if (!conversationId) return false;
      const trimmed = params.content.trim();
      const files = params.files.slice(0, 5);
      if (!trimmed && files.length === 0) return false;

      const clientTempId = generateClientTempId();
      const createdBlobs: string[] = [];
      const attachments: ChatAttachmentItem[] = files.map((file) => {
        const previewable =
          file.type.startsWith("image/") || file.type.startsWith("video/");
        const url = previewable ? URL.createObjectURL(file) : "";
        if (url) createdBlobs.push(url);
        return {
          url,
          filename: file.name,
          mimetype: file.type,
          size: file.size,
        };
      });
      if (createdBlobs.length > 0) {
        blobUrlsRef.current.set(clientTempId, createdBlobs);
      }

      const allImages =
        files.length > 0 && files.every((f) => f.type.startsWith("image/"));
      const messageType: ChatMessageType =
        files.length === 0 ? "TEXT" : allImages ? "IMAGE" : "FILE";

      const retryPayload: SendChatMessagePayload = {
        content: trimmed || undefined,
        files: files.length > 0 ? files : undefined,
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
        fileUrl: attachments[0]?.url,
        fileName: attachments[0]?.filename,
        fileSize: attachments[0]?.size,
        fileType: attachments[0]?.mimetype,
        attachments: attachments.length > 0 ? attachments : undefined,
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

      const sidebarPreview: ChatMessageItem =
        !trimmed && allImages && files.length > 1
          ? { ...optimistic, content: `[${files.length} hình ảnh]` }
          : optimistic;

      appendUniqueMessageInCache(queryClient, optimistic);
      bumpConversationLastMessageInCache(
        queryClient,
        conversationId,
        sidebarPreview
      );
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

  return { sendOptimisticMessage, retryFailedMessage };
}
