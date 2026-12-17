"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_SOCIAL_REALTIME_SNAPSHOT,
  socialRealtimeStore,
  type SocialRealtimeSnapshot,
} from "@/store/social-realtime-store";
import type { ChatTypingUser } from "@/types/social";

const EMPTY_TYPING_LIST: ChatTypingUser[] = [];

export function useSocialRealtimeStore(): SocialRealtimeSnapshot {
  return useSyncExternalStore(
    (listener) => socialRealtimeStore.subscribe(listener),
    () => socialRealtimeStore.getSnapshot(),
    () => SERVER_SOCIAL_REALTIME_SNAPSHOT
  );
}

export function useUserOnlineStatus(
  userId?: string | null,
  fallbackOnline = false
): boolean {
  const { presenceByUserId } = useSocialRealtimeStore();
  if (!userId) return fallbackOnline;
  const entry = presenceByUserId[userId];
  return entry ? entry.isOnline : fallbackOnline;
}

export function useConversationTypingUsers(
  conversationId?: string | null
): ChatTypingUser[] {
  const { typingByConversation } = useSocialRealtimeStore();
  if (!conversationId) return EMPTY_TYPING_LIST;
  return typingByConversation[conversationId] ?? EMPTY_TYPING_LIST;
}
