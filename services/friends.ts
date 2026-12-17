import apiClient from "@/lib/axios";
import {
  mapApiConversation,
  mapApiFriendshipToFriend,
  mapApiSocialUser,
} from "@/services/social-mappers";
import type {
  ApiChatConversation,
  ApiFriendship,
  ApiSocialUser,
  ChatConversationItem,
  FriendItem,
  FriendRelationshipStatus,
  FriendRequestItem,
  FriendRequestsSubTab,
  FriendSearchUser,
  FriendshipStatus,
  RespondFriendAction,
} from "@/types/social";

interface ApiListEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T[];
}

interface ApiObjectEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

interface ApiSearchUserRaw extends ApiSocialUser {
  relationshipStatus?: string;
  friendshipId?: string | null;
  conversationId?: string | null;
}

function normalizeRelationshipStatus(raw?: string): FriendRelationshipStatus {
  const upper = (raw || "NONE").toUpperCase();
  if (
    upper === "PENDING_SENT" ||
    upper === "PENDING_RECEIVED" ||
    upper === "ACCEPTED" ||
    upper === "BLOCKED_BY_ME"
  ) {
    return upper;
  }
  return "NONE";
}

function normalizeFriendshipStatus(raw?: string): FriendshipStatus {
  const upper = (raw || "PENDING").toUpperCase();
  if (upper === "ACCEPTED" || upper === "REJECTED" || upper === "BLOCKED") {
    return upper;
  }
  return "PENDING";
}

function extractList<T>(
  payload: ApiListEnvelope<T> | T[],
  fallbackError: string
): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    if (payload.success === false) {
      throw new Error(payload.message || fallbackError);
    }
    return Array.isArray(payload.data) ? payload.data : [];
  }
  return [];
}

function mapFriendRequest(raw: ApiFriendship): FriendRequestItem | null {
  const id = String(raw._id || raw.id || "");
  if (!id) return null;
  const requester = mapApiSocialUser(raw.requester ?? raw.sender ?? raw.user);
  const recipient = mapApiSocialUser(raw.recipient ?? raw.receiver);
  if (!requester && !recipient) return null;

  return {
    id,
    requester: requester ?? recipient!,
    recipient,
    status: normalizeFriendshipStatus(raw.status),
    createdAt: raw.createdAt || raw.updatedAt,
  };
}

export const friendsService = {
  async searchUsers(query: string): Promise<FriendSearchUser[]> {
    const q = query.trim();
    if (q.length < 2) return [];
    const response = await apiClient.get<
      ApiListEnvelope<ApiSearchUserRaw> | ApiSearchUserRaw[]
    >("friends/search", { params: { q } });

    const list = extractList(response.data, "Failed to search users");
    return list
      .map((raw): FriendSearchUser | null => {
        const user = mapApiSocialUser(raw);
        if (!user) return null;
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          isOnline: user.isOnline,
          lastSeenAt: user.lastSeenAt,
          relationshipStatus: normalizeRelationshipStatus(
            raw.relationshipStatus
          ),
          friendshipId: raw.friendshipId ?? null,
          conversationId: raw.conversationId ?? null,
        };
      })
      .filter((item): item is FriendSearchUser => Boolean(item));
  },

  async sendFriendRequest(recipientId: string): Promise<void> {
    const response = await apiClient.post<ApiObjectEnvelope<ApiFriendship>>(
      "friends/request",
      { recipientId }
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to send friend request");
    }
  },

  async getFriendRequests(
    type: FriendRequestsSubTab
  ): Promise<FriendRequestItem[]> {
    const response = await apiClient.get<
      ApiListEnvelope<ApiFriendship> | ApiFriendship[]
    >("friends/requests", { params: { type } });

    const list = extractList(response.data, "Failed to fetch friend requests");
    return list
      .map(mapFriendRequest)
      .filter((item): item is FriendRequestItem => Boolean(item));
  },

  async respondFriendRequest(
    friendshipId: string,
    action: RespondFriendAction
  ): Promise<{ conversationId?: string | null }> {
    const response = await apiClient.patch<
      ApiObjectEnvelope<{ conversationId?: string | null }>
    >(`friends/requests/${encodeURIComponent(friendshipId)}/respond`, {
      action,
    });
    if (response.data?.success === false) {
      throw new Error(
        response.data.message || "Failed to respond to friend request"
      );
    }
    return { conversationId: response.data?.data?.conversationId ?? null };
  },

  async getFriends(currentUserId?: string): Promise<FriendItem[]> {
    const response = await apiClient.get<
      ApiListEnvelope<ApiFriendship | ApiSocialUser> | Array<ApiFriendship | ApiSocialUser>
    >("friends");

    const list = extractList(response.data, "Failed to fetch friends list");
    const items: FriendItem[] = [];
    for (const raw of list) {
      const asFriendship = raw as ApiFriendship;
      const hasFriendshipFields = Boolean(
        asFriendship.friend ||
          asFriendship.requester ||
          asFriendship.recipient ||
          asFriendship.sender ||
          asFriendship.receiver ||
          asFriendship.user
      );
      if (hasFriendshipFields) {
        const mapped = mapApiFriendshipToFriend(asFriendship, currentUserId);
        if (mapped) items.push(mapped);
      } else {
        const user = mapApiSocialUser(raw as ApiSocialUser);
        if (user) {
          items.push({
            friendshipId: user.id,
            user,
            conversationId: null,
          });
        }
      }
    }
    return items;
  },

  async unfriendUser(friendUserId: string): Promise<void> {
    const response = await apiClient.delete<ApiObjectEnvelope<unknown>>(
      `friends/${encodeURIComponent(friendUserId)}`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to remove friend");
    }
  },

  async blockUser(targetUserId: string): Promise<void> {
    const response = await apiClient.post<ApiObjectEnvelope<unknown>>(
      `friends/${encodeURIComponent(targetUserId)}/block`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to block user");
    }
  },

  async unblockUser(userId: string): Promise<void> {
    const response = await apiClient.delete<ApiObjectEnvelope<unknown>>(
      `friends/${encodeURIComponent(userId)}/block`
    );
    if (response.data?.success === false) {
      throw new Error(response.data.message || "Failed to unblock user");
    }
  },

  async openDirectConversation(
    participantId: string
  ): Promise<ChatConversationItem | null> {
    const response = await apiClient.post<
      ApiObjectEnvelope<ApiChatConversation> | ApiChatConversation
    >("chat/conversations/direct", { participantId });

    const payload = response.data;
    if (payload && "success" in payload && payload.success === false) {
      throw new Error(
        payload.message || "Failed to start direct conversation"
      );
    }

    const raw =
      payload && "data" in payload
        ? payload.data
        : (payload as ApiChatConversation);
    return mapApiConversation(raw);
  },
};
