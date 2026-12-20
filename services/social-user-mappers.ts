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

  const nestedUser =
    raw.user && typeof raw.user === "object"
      ? raw.user
      : raw.userId && typeof raw.userId === "object"
        ? raw.userId
        : null;
  const source = nestedUser ?? raw;

  const id = String(
    source._id ||
      source.id ||
      (typeof source.userId === "string" ? source.userId : "") ||
      raw._id ||
      raw.id ||
      (typeof raw.userId === "string" ? raw.userId : "") ||
      ""
  );
  if (!id) return undefined;

  const rawRole = raw.role ?? source.role;
  const role =
    typeof rawRole === "string" && rawRole.trim()
      ? rawRole.trim().toUpperCase()
      : undefined;

  return {
    id,
    _id: id,
    name: source.name || source.email || raw.name || raw.email || "User",
    email: source.email ?? raw.email,
    avatar: source.avatar ?? raw.avatar,
    role,
    isOnline:
      typeof source.isOnline === "boolean" ? source.isOnline : raw.isOnline,
    lastSeenAt:
      source.lastSeenAt ??
      source.lastSeen ??
      source.lastActiveAt ??
      raw.lastSeenAt ??
      raw.lastSeen ??
      raw.lastActiveAt ??
      null,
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
