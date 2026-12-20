import type { MessageCallInfo } from "@/types/call";
import type { ApiChatAttachment, ChatAttachmentItem } from "@/types/chat-media";

export type { ApiChatAttachment, ChatAttachmentItem };

export interface SocialUserSummary {
  id: string;
  _id?: string;
  name: string;
  email?: string;
  avatar?: string;
  role?: "ADMIN" | "MEMBER" | string;
  isOnline?: boolean;
  lastSeenAt?: string | null;
}

export interface PresenceStatus {
  isOnline: boolean;
  lastSeenAt?: string;
  updatedBySocket?: boolean;
}

export interface PresenceUpdatePayload {
  userId: string;
  isOnline: boolean;
  timestamp?: string;
}

export type FriendshipStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED";

export type FriendRelationshipStatus =
  | "NONE"
  | "PENDING_SENT"
  | "PENDING_RECEIVED"
  | "ACCEPTED"
  | "BLOCKED_BY_ME";

export type FriendsWorkspaceTab = "friends" | "requests" | "search";
export type FriendRequestsSubTab = "received" | "sent";
export type RespondFriendAction = "ACCEPT" | "REJECT";

export interface FriendSearchUser {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeenAt?: string | null;
  relationshipStatus: FriendRelationshipStatus;
  friendshipId?: string | null;
  conversationId?: string | null;
}

export interface ApiSocialUser {
  _id?: string;
  id?: string;
  userId?: string | ApiSocialUser;
  user?: ApiSocialUser;
  name?: string;
  email?: string;
  avatar?: string;
  role?: string;
  isOnline?: boolean;
  lastSeenAt?: string | null;
  lastSeen?: string | null;
  lastActiveAt?: string | null;
}

export interface ApiFriendship {
  _id?: string;
  id?: string;
  requester?: ApiSocialUser | string;
  recipient?: ApiSocialUser | string;
  sender?: ApiSocialUser | string;
  receiver?: ApiSocialUser | string;
  friend?: ApiSocialUser;
  user?: ApiSocialUser;
  status?: string;
  conversationId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface FriendItem {
  friendshipId: string;
  user: SocialUserSummary;
  conversationId?: string | null;
  since?: string;
}

export interface FriendRequestItem {
  id: string;
  requester: SocialUserSummary;
  recipient?: SocialUserSummary;
  status: FriendshipStatus;
  createdAt?: string;
}

export interface FriendRequestNewPayload {
  friendship?: ApiFriendship;
  request?: ApiFriendship;
  _id?: string;
  requester?: ApiSocialUser;
  sender?: ApiSocialUser;
  from?: ApiSocialUser;
  message?: string;
}

export interface FriendRequestAcceptedPayload {
  friendship?: ApiFriendship;
  conversationId?: string;
  conversation?: ApiChatConversation;
  user?: ApiSocialUser;
  friend?: ApiSocialUser;
}

export interface FriendRemovedPayload {
  friendshipId?: string;
  userId?: string;
  friendId?: string;
  removedBy?: string;
}

export type ChatMessageType = "TEXT" | "IMAGE" | "FILE" | "SYSTEM" | "CALL";

export interface ChatReadReceipt {
  userId: string;
  readAt: string;
}

export interface ChatReplyPreview {
  id: string;
  content: string;
  senderName?: string;
  messageType: ChatMessageType;
  isDeleted?: boolean;
}

export interface ApiChatMessage {
  _id?: string;
  id?: string;
  clientTempId?: string;
  conversationId?: string;
  senderId?: string | ApiSocialUser;
  sender?: ApiSocialUser;
  content?: string;
  type?: string;
  messageType?: string;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  fileType?: string | null;
  attachment?: ApiChatAttachment | null;
  attachments?: ApiChatAttachment[];
  replyTo?: string | ApiChatMessage | null;
  callInfo?: Partial<MessageCallInfo> | null;
  readBy?: Array<string | { userId?: string; user?: string; readAt?: string }>;
  isDeleted?: boolean;
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChatMessageItem {
  id: string;
  _id: string;
  clientTempId?: string;
  conversationId: string;
  senderId: string;
  sender?: SocialUserSummary;
  content: string;
  type: ChatMessageType;
  messageType: ChatMessageType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  attachments?: ChatAttachmentItem[];
  replyTo?: ChatReplyPreview | null;
  callInfo?: MessageCallInfo | null;
  readBy: ChatReadReceipt[];
  isDeleted: boolean;
  pending?: boolean;
  failed?: boolean;
  retryPayload?: SendChatMessagePayload;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessagesPagination {
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ChatMessagesPageResult {
  messages: ChatMessageItem[];
  pagination: ChatMessagesPagination;
}

export interface SendChatMessagePayload {
  content?: string;
  files?: File[];
  replyTo?: string | null;
  clientTempId?: string;
}

export interface ApiChatConversation {
  _id?: string;
  id?: string;
  type?: string;
  name?: string;
  avatar?: string;
  isGroup?: boolean;
  adminId?: string | ApiSocialUser | null;
  createdBy?: string | ApiSocialUser | null;
  peer?: ApiSocialUser | null;
  participants?: Array<ApiSocialUser | string>;
  members?: Array<ApiSocialUser | string>;
  lastMessage?: ApiChatMessage | string | null;
  unreadCount?: number;
  updatedAt?: string;
  createdAt?: string;
}

export interface ChatConversationItem {
  id: string;
  _id: string;
  type: "DIRECT" | "GROUP";
  name?: string;
  avatar?: string;
  adminId?: string | null;
  peer?: SocialUserSummary | null;
  participants: SocialUserSummary[];
  lastMessage?: ChatMessageItem | null;
  unreadCount: number;
  updatedAt: string;
  createdAt?: string;
}

export interface CreateGroupConversationPayload {
  name: string;
  participantIds: string[];
}

export interface ChatTypingUser {
  userId: string;
  userName: string;
}

export interface ChatConversationNewPayload {
  conversation?: ApiChatConversation;
  _id?: string;
  id?: string;
  type?: string;
  name?: string;
  isGroup?: boolean;
  participants?: Array<ApiSocialUser | string>;
  members?: Array<ApiSocialUser | string>;
  lastMessage?: ApiChatMessage | null;
  unreadCount?: number;
  updatedAt?: string;
  createdAt?: string;
}

export interface ChatConversationUpdatedPayload {
  conversationId: string;
  lastMessage?: ApiChatMessage | string | null;
  updatedAt?: string;
  message?: ApiChatMessage;
  senderId?: string;
}

export interface ChatMessageNewPayload extends ApiChatMessage {
  message?: ApiChatMessage;
}

export interface ChatTypingPayload {
  conversationId: string;
  userId: string;
  userName?: string;
  name?: string;
  user?: ApiSocialUser;
}

export interface ChatMessageReadPayload {
  conversationId: string;
  userId: string;
  readAt?: string;
}

export interface ChatMessageDeletedPayload {
  conversationId: string;
  messageId: string;
}
