import { DELETED_MESSAGE_PLACEHOLDER } from "@/hooks/queries/social-query-keys";
import type {
  ApiChatConversation,
  ApiChatMessage,
  ApiFriendship,
  ApiSocialUser,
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
  if (upper === "IMAGE" || upper === "FILE" || upper === "SYSTEM") {
    return upper;
  }
  return "TEXT";
}

export function mapApiSocialUser(
  raw?: ApiSocialUser | string | null
): SocialUserSummary | undefined {
  if (!raw) return undefined;
  if (typeof raw === "string") {
    return { id: raw, _id: raw, name: "User" };
  }
  const id = String(raw._id || raw.id || "");
  if (!id) return undefined;
  return {
    id,
    _id: id,
    name: raw.name || raw.email || "User",
    email: raw.email,
    avatar: raw.avatar,
    isOnline: raw.isOnline,
    lastSeenAt: raw.lastSeenAt ?? null,
  };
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

function mapReplyTo(raw?: ApiChatMessage["replyTo"]): ChatReplyPreview | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    return { id: raw, content: "", messageType: "TEXT" };
  }
  const id = String(raw._id || raw.id || "");
  if (!id) return null;
  const senderObj =
    raw.sender ||
    (raw.senderId && typeof raw.senderId === "object"
      ? raw.senderId
      : undefined);
  const sender = mapApiSocialUser(senderObj);
  const isDeleted = Boolean(raw.isDeleted || raw.deletedAt);
  const messageType = normalizeMessageType(raw.messageType || raw.type);

  return {
    id,
    senderName: sender?.name,
    messageType,
    isDeleted,
    content: isDeleted
      ? DELETED_MESSAGE_PLACEHOLDER
      : String(
          raw.content ||
            raw.fileName ||
            (messageType === "IMAGE" ? "[Image]" : messageType === "FILE" ? "[File]" : "")
        ),
  };
}

export function mapApiChatMessage(
  raw?: ApiChatMessage | null,
  fallbackConversationId?: string
): ChatMessageItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || "");
  const conversationId = String(
    raw.conversationId || fallbackConversationId || ""
  );
  if (!id || !conversationId) return null;

  const senderObj =
    raw.sender ||
    (raw.senderId && typeof raw.senderId === "object"
      ? raw.senderId
      : undefined);
  const sender = mapApiSocialUser(senderObj);
  const senderId =
    typeof raw.senderId === "string" ? raw.senderId : sender?.id || "";
  const isDeleted = Boolean(raw.isDeleted || raw.deletedAt);

  const firstAtt =
    raw.attachment ||
    (Array.isArray(raw.attachments) ? raw.attachments[0] : undefined);
  const fileUrl = raw.fileUrl || firstAtt?.fileUrl || undefined;
  const fileName = raw.fileName || firstAtt?.fileName || undefined;
  const fileSize =
    typeof raw.fileSize === "number"
      ? raw.fileSize
      : typeof firstAtt?.fileSize === "number"
        ? firstAtt.fileSize
        : undefined;
  const fileType = raw.fileType || firstAtt?.fileType || undefined;

  let messageType = normalizeMessageType(raw.messageType || raw.type);
  if (messageType === "TEXT" && fileUrl) {
    messageType = (fileType || "").startsWith("image/") ? "IMAGE" : "FILE";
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
    fileUrl: isDeleted ? undefined : fileUrl,
    fileName: isDeleted ? undefined : fileName,
    fileSize: isDeleted ? undefined : fileSize,
    fileType: isDeleted ? undefined : fileType,
    attachments:
      !isDeleted && Array.isArray(raw.attachments)
        ? raw.attachments
            .filter((a) => Boolean(a?.fileUrl))
            .map((a) => ({
              fileName: a.fileName || "Attachment",
              fileUrl: a.fileUrl || "",
              fileSize: a.fileSize,
              fileType: a.fileType,
            }))
        : undefined,
    replyTo: mapReplyTo(raw.replyTo),
    readBy: mapReadBy(raw.readBy),
    isDeleted,
    pending: false,
    failed: false,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt,
  };
}

export function mapApiConversation(
  raw?: ApiChatConversation | null
): ChatConversationItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw._id || raw.id || "");
  if (!id) return null;

  const rawParticipants = raw.participants ?? raw.members ?? [];
  const participants = rawParticipants
    .map((p) => mapApiSocialUser(p))
    .filter((p): p is SocialUserSummary => Boolean(p));

  const peer = mapApiSocialUser(raw.peer) ?? null;

  let lastMessage: ChatMessageItem | null = null;
  if (raw.lastMessage && typeof raw.lastMessage === "object") {
    const lm = raw.lastMessage;
    const lmType = normalizeMessageType(lm.messageType || lm.type);
    lastMessage =
      mapApiChatMessage(lm, id) ??
      (lm.content || lm.isDeleted || lm.fileName
        ? {
            id: String(lm._id || lm.id || `${id}-last`),
            _id: String(lm._id || lm.id || `${id}-last`),
            conversationId: id,
            senderId: typeof lm.senderId === "string" ? lm.senderId : "",
            content: lm.isDeleted
              ? DELETED_MESSAGE_PLACEHOLDER
              : String(lm.content || lm.fileName || ""),
            type: lmType,
            messageType: lmType,
            readBy: [],
            isDeleted: Boolean(lm.isDeleted),
            createdAt:
              lm.createdAt || raw.updatedAt || new Date().toISOString(),
          }
        : null);
  } else if (typeof raw.lastMessage === "string" && raw.lastMessage.trim()) {
    lastMessage = {
      id: `${id}-last`,
      _id: `${id}-last`,
      conversationId: id,
      senderId: "",
      content: raw.lastMessage,
      type: "TEXT",
      messageType: "TEXT",
      readBy: [],
      isDeleted: false,
      createdAt: raw.updatedAt || new Date().toISOString(),
    };
  }

  const isGroup =
    raw.isGroup === true || (raw.type || "").toUpperCase() === "GROUP";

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
    updatedAt:
      raw.updatedAt ||
      lastMessage?.createdAt ||
      raw.createdAt ||
      new Date().toISOString(),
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
  const recipient = mapApiSocialUser(
    friendship.recipient ?? friendship.receiver
  );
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
