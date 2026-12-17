"use client";

import { useMemo } from "react";
import { useConversationsQuery } from "@/hooks/queries/use-chat-query";
import { useFriendRequestsQuery } from "@/hooks/queries/use-friends-query";
import { useSocialRealtimeStore } from "@/hooks/use-social-realtime-store";

export function useNavbarSocialBadges(enabled: boolean) {
  const conversationsQuery = useConversationsQuery(enabled);
  const receivedRequestsQuery = useFriendRequestsQuery("received", enabled);
  const { pendingFriendRequestCount } = useSocialRealtimeStore();

  const unreadChatCount = useMemo(
    () =>
      (conversationsQuery.data ?? []).reduce(
        (sum, conv) => sum + Math.max(0, conv.unreadCount || 0),
        0
      ),
    [conversationsQuery.data]
  );

  const pendingFriendRequestsCount = Math.max(
    receivedRequestsQuery.data?.length ?? 0,
    pendingFriendRequestCount
  );

  return {
    unreadChatCount,
    pendingFriendRequestsCount,
  };
}
