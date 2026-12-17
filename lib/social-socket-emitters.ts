import { getNotificationSocket } from "@/lib/socket";
import type { ApiChatMessage } from "@/types/social";

export interface ChatMessageSendAck {
  success?: boolean;
  message?: string;
  data?: ApiChatMessage;
}

export interface EmitChatMessageSendPayload {
  conversationId: string;
  content: string;
  replyTo?: string | null;
  clientTempId: string;
}

export function isChatSocketConnected(): boolean {
  const socket = getNotificationSocket();
  return Boolean(socket && socket.connected);
}

export function emitChatMessageSend(
  payload: EmitChatMessageSendPayload,
  timeoutMs = 8000
): Promise<ChatMessageSendAck> {
  const socket = getNotificationSocket();
  if (!socket || !socket.connected) {
    return Promise.reject(new Error("Socket is not connected"));
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error("Message send timed out"));
    }, timeoutMs);

    const body = {
      conversationId: payload.conversationId,
      content: payload.content,
      clientTempId: payload.clientTempId,
      ...(payload.replyTo ? { replyTo: payload.replyTo } : {}),
    };

    socket.emit("chat:message:send", body, (ack?: ChatMessageSendAck) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(ack ?? { success: true });
    });
  });
}

export function emitChatJoinConversation(conversationId: string) {
  const socket = getNotificationSocket();
  if (!socket || !conversationId) return;
  socket.emit("chat:join", { conversationId });
}

export function emitChatLeaveConversation(conversationId: string) {
  const socket = getNotificationSocket();
  if (!socket || !conversationId) return;
  socket.emit("chat:leave", { conversationId });
}

export function emitChatTyping(conversationId: string) {
  const socket = getNotificationSocket();
  if (!socket || !conversationId) return;
  socket.emit("chat:typing", { conversationId });
}

export function emitChatStopTyping(conversationId: string) {
  const socket = getNotificationSocket();
  if (!socket || !conversationId) return;
  socket.emit("chat:stop_typing", { conversationId });
}
