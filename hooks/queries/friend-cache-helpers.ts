import type { QueryClient } from "@tanstack/react-query";
import {
  CONVERSATIONS_QUERY_KEY,
  FRIENDS_QUERY_KEY,
} from "@/hooks/queries/social-query-keys";
import type {
  ChatConversationItem,
  FriendItem,
  FriendRemovedPayload,
} from "@/types/social";

export function updatePresenceInSocialCaches(
  queryClient: QueryClient,
  userId: string,
  isOnline: boolean,
  timestamp?: string
) {
  queryClient.setQueriesData<FriendItem[]>(
    { queryKey: FRIENDS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      return prev.map((item) =>
        item.user.id === userId
          ? {
              ...item,
              user: {
                ...item.user,
                isOnline,
                lastSeenAt: timestamp ?? item.user.lastSeenAt,
              },
            }
          : item
      );
    }
  );

  queryClient.setQueriesData<ChatConversationItem[]>(
    { queryKey: CONVERSATIONS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      return prev.map((conv) => {
        const hasParticipant = conv.participants.some((p) => p.id === userId);
        const matchesPeer = conv.peer?.id === userId;
        if (!hasParticipant && !matchesPeer) return conv;
        return {
          ...conv,
          ...(matchesPeer && conv.peer
            ? {
                peer: {
                  ...conv.peer,
                  isOnline,
                  lastSeenAt: timestamp ?? conv.peer.lastSeenAt,
                },
              }
            : {}),
          participants: hasParticipant
            ? conv.participants.map((p) =>
                p.id === userId
                  ? { ...p, isOnline, lastSeenAt: timestamp ?? p.lastSeenAt }
                  : p
              )
            : conv.participants,
        };
      });
    }
  );
}

export function upsertFriendInCache(
  queryClient: QueryClient,
  friend: FriendItem
) {
  queryClient.setQueriesData<FriendItem[]>(
    { queryKey: FRIENDS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      const exists = prev.some(
        (f) =>
          f.user.id === friend.user.id || f.friendshipId === friend.friendshipId
      );
      if (exists) {
        return prev.map((f) =>
          f.user.id === friend.user.id || f.friendshipId === friend.friendshipId
            ? { ...f, ...friend }
            : f
        );
      }
      return [friend, ...prev];
    }
  );
}

export function removeFriendFromCache(
  queryClient: QueryClient,
  payload?: FriendRemovedPayload
) {
  const targetUserId = payload?.friendId || payload?.userId;
  const targetFriendshipId = payload?.friendshipId;
  if (!targetUserId && !targetFriendshipId) return;

  queryClient.setQueriesData<FriendItem[]>(
    { queryKey: FRIENDS_QUERY_KEY },
    (prev) => {
      if (!Array.isArray(prev)) return prev;
      return prev.filter(
        (f) =>
          (targetUserId ? f.user.id !== targetUserId : true) &&
          (targetFriendshipId ? f.friendshipId !== targetFriendshipId : true)
      );
    }
  );
}
