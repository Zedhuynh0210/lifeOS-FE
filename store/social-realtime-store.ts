import type { ChatTypingUser, PresenceStatus } from "@/types/social";

export interface SocialRealtimeSnapshot {
  presenceByUserId: Record<string, PresenceStatus>;
  pendingFriendRequestCount: number;
  activeConversationId: string | null;
  typingByConversation: Record<string, ChatTypingUser[]>;
}

type Listener = () => void;

const LAST_SEEN_STORAGE_KEY = "lifeos_presence_last_seen";

function readCachedLastSeen(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LAST_SEEN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function writeCachedLastSeen(userId: string, iso: string) {
  if (typeof window === "undefined" || !userId || !iso) return;
  try {
    const current = readCachedLastSeen();
    current[userId] = iso;
    localStorage.setItem(LAST_SEEN_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

const EMPTY_SNAPSHOT: SocialRealtimeSnapshot = {
  presenceByUserId: {},
  pendingFriendRequestCount: 0,
  activeConversationId: null,
  typingByConversation: {},
};

class SocialRealtimeStore {
  private snapshot: SocialRealtimeSnapshot = EMPTY_SNAPSHOT;
  private listeners = new Set<Listener>();
  private closedListeners = new Set<(conversationId: string) => void>();

  getSnapshot(): SocialRealtimeSnapshot {
    return this.snapshot;
  }

  setUserPresence(userId: string, isOnline: boolean, timestamp?: string) {
    const id = String(userId || "");
    if (!id) return;
    const prev = this.snapshot.presenceByUserId[id];
    const resolvedLastSeen =
      timestamp ??
      (!isOnline ? new Date().toISOString() : prev?.lastSeenAt);

    if (!isOnline && resolvedLastSeen) {
      writeCachedLastSeen(id, resolvedLastSeen);
    }

    if (
      prev &&
      prev.isOnline === isOnline &&
      prev.lastSeenAt === resolvedLastSeen &&
      prev.updatedBySocket === true
    ) {
      return;
    }

    this.snapshot = {
      ...this.snapshot,
      presenceByUserId: {
        ...this.snapshot.presenceByUserId,
        [id]: {
          isOnline,
          lastSeenAt: resolvedLastSeen,
          updatedBySocket: true,
        },
      },
    };
    this.emit();
  }

  seedPresence(
    entries: Array<{
      userId: string;
      isOnline: boolean;
      lastSeenAt?: string | null;
    }>
  ) {
    if (!entries.length) return;
    let changed = false;
    const next = { ...this.snapshot.presenceByUserId };
    const cachedLastSeen = readCachedLastSeen();

    for (const entry of entries) {
      const id = String(entry.userId || "");
      if (!id) continue;
      const existing = next[id];
      const resolvedLastSeen =
        entry.lastSeenAt ?? existing?.lastSeenAt ?? cachedLastSeen[id];
      if (entry.lastSeenAt) {
        writeCachedLastSeen(id, entry.lastSeenAt);
      }

      // Never let a REST seed overwrite a fresher live Socket presence update
      if (existing?.updatedBySocket) {
        if (resolvedLastSeen && resolvedLastSeen !== existing.lastSeenAt) {
          next[id] = { ...existing, lastSeenAt: resolvedLastSeen };
          changed = true;
        }
        continue;
      }

      if (
        !existing ||
        existing.isOnline !== entry.isOnline ||
        existing.lastSeenAt !== resolvedLastSeen
      ) {
        next[id] = {
          isOnline: entry.isOnline,
          lastSeenAt: resolvedLastSeen,
          updatedBySocket: false,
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

  notifyConversationClosed(conversationId: string) {
    if (!conversationId) return;
    if (this.snapshot.activeConversationId === conversationId) {
      this.snapshot = { ...this.snapshot, activeConversationId: null };
      this.emit();
    }
    this.closedListeners.forEach((cb) => cb(conversationId));
  }

  onConversationClosed(listener: (conversationId: string) => void) {
    this.closedListeners.add(listener);
    return () => {
      this.closedListeners.delete(listener);
    };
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
