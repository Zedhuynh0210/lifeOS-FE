import { DELETED_MESSAGE_PLACEHOLDER } from "@/hooks/queries/social-query-keys";
import { mapMessageCallInfo } from "@/lib/call-format";
import type {
  ApiChatAttachment,
  ApiChatConversation,
  ApiChatMessage,
  ApiFriendship,
  ApiSocialUser,
  ChatAttachmentItem,
  ChatConversationItem,
  ChatMessageItem,
  ChatMessageType,
  ChatReadReceipt,
  ChatReplyPreview,
  FriendItem,
  SocialUserSummary,
} from "@/types/social";

export function normalizeMessageType(raw?: string): ChatMessageType {
  const upper = (raw || "TEXT").toUpperCase();
  if (upper === "IMAGE" || upper === "FILE" || upper === "SYSTEM" || upper === "CALL") {
    return upper;
  }
  return "TEXT";
}

export function getLastMessagePreviewText(
  content?: string | null,
  messageType?: ChatMessageType,
  isDeleted?: boolean
): string {
  if (isDeleted) return DELETED_MESSAGE_PLACEHOLDER;
  if (content && content.trim()) return content;
  if (messageType === "IMAGE") return "[Hình ảnh]";
  if (messageType === "FILE") return "[Tệp đính kèm]";
  if (messageType === "CALL") return "[Cuộc gọi]";
  return "";
}

export function mapApiSocialUser(
  raw?: ApiSocialUser | string | null
): SocialUserSummary | undefined {
  if (!raw) return undefined;
  if (typeof raw === "string") return { id: raw, _id: raw, name: "User" };
  const id = String(raw._id || raw.id || raw.userId || "");
  if (!id) return undefined;
  return {
    id,
    _id: id,
    name: raw.name || raw.email || "User",
    email: raw.email,
    avatar: raw.avatar,
    isOnline: raw.isOnline,
    lastSeenAt: raw.lastSeenAt ?? raw.lastSeen ?? raw.lastActiveAt ?? null,
  };
}

export function resolveConversationPeer(
  conv?: ChatConversationItem | null,
  currentUserId?: string
): SocialUserSummary | null {
  if (!conv || conv.type === "GROUP") return null;
  if (conv.peer?.id) return conv.peer;
  const other = currentUserId
    ? conv.participants.find((p) => p.id !== currentUserId)
    : undefined;
  return other ?? conv.participants[0] ?? null;
}

function mapReadBy(raw?: ApiChatMessage["readBy"]): ChatReadReceipt[] {
  if (!Array.isArray(raw)) return [];
  const receipts: ChatReadReceipt[] = [];
  for (const entry of raw) {
    if (typeof entry === "string" && entry) {
      receipts.push({ userId: entry, readAt: "" });
    } else if (entry && typeof entry === "object") {
      const uid = String(entry.userId || entry.user || "");
      if (uid) receipts.push({ userId: uid, readAt: entry.readAt || "" });
    }
  }
  return receipts;
}

function mapSingleAttachment(raw?: ApiChatAttachment | null): ChatAttachmentItem | null {
  if (!raw || typeof raw !== "object") return null;
  const url = raw.url || raw.fileUrl;
  if (!url) return null;
  return {
    url,
    filename: raw.filename || raw.fileName || "Attachment",
    mimetype: raw.mimetype || raw.fileType,
    size: typeof raw.size === "number" ? raw.size : raw.fileSize,
  };
}

function mapAttachments(raw: ApiChatMessage): ChatAttachmentItem[] {
  const list: ChatAttachmentItem[] = [];
  if (Array.isArray(raw.attachments)) {
    for (const entry of raw.attachments) {
      const mapped = mapSingleAttachment(entry);
      if (mapped) list.push(mapped);
    }
  }
  if (list.length === 0 && raw.attachment) {
    const mapped = mapSingleAttachment(raw.attachment);
    if (mapped) list.push(mapped);
  }
  if (list.length === 0 && raw.fileUrl) {
    list.push({
      url: raw.fileUrl,
      filename: raw.fileName || "Attachment",
      mimetype: raw.fileType || undefined,
      size: typeof raw.fileSize === "number" ? raw.fileSize : undefined,
    });
  }
  return list;
}

function mapReplyTo(raw?: ApiChatMessage["replyTo"]): ChatReplyPreview | null {
  if (!raw) return null;
  if (typeof raw === "string") return { id: raw, content: "", messageType: "TEXT" };
  const id = String(raw._id || raw.id || "");
  if (!id) return null;
  const senderObj =
    raw.sender ||
    (raw.senderId && typeof raw.senderId === "object" ? raw.senderId : undefined);
  const sender = mapApiSocialUser(senderObj);
  const isDeleted = Boolean(raw.isDeleted || raw.deletedAt);
  const messageType = normalizeMessageType(raw.messageType || raw.type);

  return {
    id,
    senderName: sender?.name,
    messageType,
    isDeleted,
    content: getLastMessagePreviewText(raw.content, messageType, isDeleted),
  };
}

export function mapApiChatMessage(
  raw?: ApiChatMessage | null,
  fallbackConversationId?: string
): ChatMessageItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || "");
  const conversationId = String(raw.conversationId || fallbackConversationId || "");
  if (!id || !conversationId) return null;

  const senderObj =
    raw.sender ||
    (raw.senderId && typeof raw.senderId === "object" ? raw.senderId : undefined);
  const sender = mapApiSocialUser(senderObj);
  const senderId = typeof raw.senderId === "string" ? raw.senderId : sender?.id || "";
  const isDeleted = Boolean(raw.isDeleted || raw.deletedAt);
  const attachments = isDeleted ? [] : mapAttachments(raw);
  const firstAtt = attachments[0];

  let messageType = normalizeMessageType(raw.messageType || raw.type);
  if (messageType === "TEXT" && firstAtt) {
    messageType = firstAtt.mimetype?.startsWith("image/") ? "IMAGE" : "FILE";
  }

  return {
    id,
    _id: id,
    ...(raw.clientTempId ? { clientTempId: raw.clientTempId } : {}),
    conversationId,
    senderId,
    sender,
    content: isDeleted ? DELETED_MESSAGE_PLACEHOLDER : String(raw.content ?? ""),
    type: messageType,
    messageType,
    fileUrl: firstAtt?.url,
    fileName: firstAtt?.filename,
    fileSize: firstAtt?.size,
    fileType: firstAtt?.mimetype,
    attachments: attachments.length > 0 ? attachments : undefined,
    replyTo: mapReplyTo(raw.replyTo),
    callInfo: mapMessageCallInfo(raw.callInfo),
    readBy: mapReadBy(raw.readBy),
    isDeleted,
    pending: false,
    failed: false,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt,
  };
}

export function mapLastMessageObject(
  raw: ApiChatMessage | string | null | undefined,
  conversationId: string,
  fallbackUpdatedAt?: string
): ChatMessageItem | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    if (!raw.trim()) return null;
    return {
      id: `${conversationId}-last`,
      _id: `${conversationId}-last`,
      conversationId,
      senderId: "",
      content: raw,
      type: "TEXT",
      messageType: "TEXT",
      readBy: [],
      isDeleted: false,
      createdAt: fallbackUpdatedAt || new Date().toISOString(),
    };
  }

  const mapped = mapApiChatMessage(raw, conversationId);
  if (mapped) {
    return {
      ...mapped,
      content: getLastMessagePreviewText(
        mapped.content,
        mapped.messageType,
        mapped.isDeleted
      ),
    };
  }

  const lmType = normalizeMessageType(raw.messageType || raw.type);
  const isDeleted = Boolean(raw.isDeleted || raw.deletedAt);
  const preview = getLastMessagePreviewText(raw.content, lmType, isDeleted);
  if (!preview) return null;

  return {
    id: String(raw._id || raw.id || `${conversationId}-last`),
    _id: String(raw._id || raw.id || `${conversationId}-last`),
    conversationId,
    senderId: typeof raw.senderId === "string" ? raw.senderId : "",
    content: preview,
    type: lmType,
    messageType: lmType,
    readBy: [],
    isDeleted,
    createdAt: raw.createdAt || fallbackUpdatedAt || new Date().toISOString(),
  };
}

export function mapApiConversation(
  raw?: ApiChatConversation | null
): ChatConversationItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || "");
  if (!id) return null;

  const participants = (raw.participants ?? raw.members ?? [])
    .map((p) => mapApiSocialUser(p))
    .filter((p): p is SocialUserSummary => Boolean(p));

  const peer = mapApiSocialUser(raw.peer) ?? null;
  const lastMessage = mapLastMessageObject(raw.lastMessage, id, raw.updatedAt);
  const isGroup = raw.isGroup === true || (raw.type || "").toUpperCase() === "GROUP";

  return {
    id,
    _id: id,
    type: isGroup ? "GROUP" : "DIRECT",
    name: raw.name || peer?.name,
    avatar: raw.avatar || peer?.avatar,
    peer,
    participants,
    lastMessage,
    unreadCount: Math.max(0, Number(raw.unreadCount ?? 0)),
    updatedAt: raw.updatedAt || lastMessage?.createdAt || raw.createdAt || new Date().toISOString(),
    createdAt: raw.createdAt,
  };
}

export function mapApiFriendshipToFriend(
  friendship?: ApiFriendship | null,
  currentUserId?: string,
  conversationId?: string | null
): FriendItem | null {
  if (!friendship || typeof friendship !== "object") return null;
  const friendshipId = String(friendship._id || friendship.id || "");
  const requester = mapApiSocialUser(friendship.requester ?? friendship.sender);
  const recipient = mapApiSocialUser(friendship.recipient ?? friendship.receiver);
  const directFriend = mapApiSocialUser(friendship.friend ?? friendship.user);

  const peer =
    directFriend ||
    (currentUserId && requester?.id === currentUserId
      ? recipient
      : recipient?.id === currentUserId
        ? requester
        : requester || recipient);

  if (!peer) return null;

  return {
    friendshipId: friendshipId || peer.id,
    user: peer,
    conversationId: conversationId ?? friendship.conversationId ?? null,
    since: friendship.updatedAt || friendship.createdAt,
  };
}
