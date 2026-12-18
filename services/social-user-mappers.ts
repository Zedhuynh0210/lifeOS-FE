import type {
  ApiFriendship,
  ApiSocialUser,
  ChatConversationItem,
  FriendItem,
  SocialUserSummary,
} from "@/types/social";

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
