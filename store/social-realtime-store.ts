import type { ChatTypingUser, PresenceStatus } from "@/types/social";

export interface SocialRealtimeSnapshot {
  presenceByUserId: Record<string, PresenceStatus>;
  pendingFriendRequestCount: number;
  activeConversationId: string | null;
  typingByConversation: Record<string, ChatTypingUser[]>;
}

type Listener = () => void;

const EMPTY_SNAPSHOT: SocialRealtimeSnapshot = {
  presenceByUserId: {},
  pendingFriendRequestCount: 0,
  activeConversationId: null,
  typingByConversation: {},
};

class SocialRealtimeStore {
  private snapshot: SocialRealtimeSnapshot = EMPTY_SNAPSHOT;
  private listeners = new Set<Listener>();

  getSnapshot(): SocialRealtimeSnapshot {
    return this.snapshot;
  }

  setUserPresence(userId: string, isOnline: boolean, timestamp?: string) {
    if (!userId) return;
    const prev = this.snapshot.presenceByUserId[userId];
    if (
      prev &&
      prev.isOnline === isOnline &&
      prev.lastSeenAt === (timestamp ?? prev.lastSeenAt)
    ) {
      return;
    }

    this.snapshot = {
      ...this.snapshot,
      presenceByUserId: {
        ...this.snapshot.presenceByUserId,
        [userId]: {
          isOnline,
          lastSeenAt: timestamp ?? prev?.lastSeenAt,
        },
      },
    };
    this.emit();
  }

  seedPresence(entries: Array<{ userId: string; isOnline: boolean; lastSeenAt?: string | null }>) {
    if (!entries.length) return;
    let changed = false;
    const next = { ...this.snapshot.presenceByUserId };

    for (const entry of entries) {
      if (!entry.userId) continue;
      const existing = next[entry.userId];
      if (!existing || existing.isOnline !== entry.isOnline) {
        next[entry.userId] = {
          isOnline: entry.isOnline,
          lastSeenAt: entry.lastSeenAt ?? existing?.lastSeenAt,
        };
        changed = true;
      }
    }

    if (!changed) return;
    this.snapshot = {
      ...this.snapshot,
      presenceByUserId: next,
    };
    this.emit();
  }

  setPendingFriendRequestCount(count: number) {
    const safe = Math.max(0, Math.floor(count));
    if (this.snapshot.pendingFriendRequestCount === safe) return;
    this.snapshot = {
      ...this.snapshot,
      pendingFriendRequestCount: safe,
    };
    this.emit();
  }

  incrementPendingFriendRequestCount(delta = 1) {
    this.setPendingFriendRequestCount(
      this.snapshot.pendingFriendRequestCount + delta
    );
  }

  decrementPendingFriendRequestCount(delta = 1) {
    this.setPendingFriendRequestCount(
      this.snapshot.pendingFriendRequestCount - delta
    );
  }

  setActiveConversationId(conversationId: string | null) {
    if (this.snapshot.activeConversationId === conversationId) return;
    this.snapshot = {
      ...this.snapshot,
      activeConversationId: conversationId,
    };
    this.emit();
  }

  getActiveConversationId(): string | null {
    return this.snapshot.activeConversationId;
  }

  setTypingUser(conversationId: string, user: ChatTypingUser) {
    if (!conversationId || !user.userId) return;
    const current = this.snapshot.typingByConversation[conversationId] ?? [];
    const exists = current.some((u) => u.userId === user.userId);
    const nextList = exists
      ? current.map((u) => (u.userId === user.userId ? user : u))
      : [...current, user];

    this.snapshot = {
      ...this.snapshot,
      typingByConversation: {
        ...this.snapshot.typingByConversation,
        [conversationId]: nextList,
      },
    };
    this.emit();
  }

  removeTypingUser(conversationId: string, userId: string) {
    if (!conversationId || !userId) return;
    const current = this.snapshot.typingByConversation[conversationId];
    if (!current || !current.some((u) => u.userId === userId)) return;

    const filtered = current.filter((u) => u.userId !== userId);
    const nextTyping = { ...this.snapshot.typingByConversation };
    if (filtered.length === 0) {
      delete nextTyping[conversationId];
    } else {
      nextTyping[conversationId] = filtered;
    }

    this.snapshot = {
      ...this.snapshot,
      typingByConversation: nextTyping,
    };
    this.emit();
  }

  clearTypingForConversation(conversationId: string) {
    if (!this.snapshot.typingByConversation[conversationId]) return;
    const nextTyping = { ...this.snapshot.typingByConversation };
    delete nextTyping[conversationId];
    this.snapshot = {
      ...this.snapshot,
      typingByConversation: nextTyping,
    };
    this.emit();
  }

  clear() {
    this.snapshot = EMPTY_SNAPSHOT;
    this.emit();
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  }
}

export const socialRealtimeStore = new SocialRealtimeStore();
export const SERVER_SOCIAL_REALTIME_SNAPSHOT = EMPTY_SNAPSHOT;
