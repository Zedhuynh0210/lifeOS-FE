import type { MeetingLiveKitCredentials } from "@/types/meeting";

export interface ActiveMeetingSession {
  meetingId: string;
  title: string;
  conversationId: string | null;
  isHost: boolean;
  livekit: MeetingLiveKitCredentials;
}

export interface MeetingRealtimeSnapshot {
  activeSession: ActiveMeetingSession | null;
  isMinimized: boolean;
}

type StoreListener = () => void;
type MeetingEndedListener = (meetingId: string) => void;

const storeListeners = new Set<StoreListener>();
const endedListeners = new Set<MeetingEndedListener>();
const locallyEndedAt = new Map<string, number>();

const LOCAL_END_DEDUPE_MS = 6000;

const SERVER_SNAPSHOT: MeetingRealtimeSnapshot = {
  activeSession: null,
  isMinimized: false,
};

let snapshot: MeetingRealtimeSnapshot = SERVER_SNAPSHOT;

function emitStore() {
  storeListeners.forEach((listener) => listener());
}

export const meetingRealtimeStore = {
  getSnapshot(): MeetingRealtimeSnapshot {
    return snapshot;
  },

  getServerSnapshot(): MeetingRealtimeSnapshot {
    return SERVER_SNAPSHOT;
  },

  subscribe(listener: StoreListener) {
    storeListeners.add(listener);
    return () => {
      storeListeners.delete(listener);
    };
  },

  startSession(session: ActiveMeetingSession) {
    snapshot = {
      activeSession: session,
      isMinimized: false,
    };
    emitStore();
  },

  updateSessionMeta(
    meetingId: string,
    patch: Partial<
      Pick<ActiveMeetingSession, "title" | "conversationId" | "isHost">
    >
  ) {
    const current = snapshot.activeSession;
    if (!current || current.meetingId !== meetingId) return;
    const nextTitle = patch.title ?? current.title;
    const nextConv =
      patch.conversationId !== undefined
        ? patch.conversationId
        : current.conversationId;
    const nextHost = patch.isHost ?? current.isHost;
    if (
      nextTitle === current.title &&
      nextConv === current.conversationId &&
      nextHost === current.isHost
    ) {
      return;
    }
    snapshot = {
      ...snapshot,
      activeSession: {
        ...current,
        title: nextTitle,
        conversationId: nextConv,
        isHost: nextHost,
      },
    };
    emitStore();
  },

  setMinimized(isMinimized: boolean) {
    if (!snapshot.activeSession || snapshot.isMinimized === isMinimized) return;
    snapshot = { ...snapshot, isMinimized };
    emitStore();
  },

  clearSession() {
    if (!snapshot.activeSession && !snapshot.isMinimized) return;
    snapshot = SERVER_SNAPSHOT;
    emitStore();
  },

  getActiveRoomMeetingId(): string | null {
    return snapshot.activeSession?.meetingId ?? null;
  },

  markEndedLocally(meetingId: string) {
    if (!meetingId) return;
    locallyEndedAt.set(meetingId, Date.now());
  },

  consumeEndedLocally(meetingId: string): boolean {
    const ts = locallyEndedAt.get(meetingId);
    if (!ts) return false;
    locallyEndedAt.delete(meetingId);
    return Date.now() - ts < LOCAL_END_DEDUPE_MS;
  },

  subscribeMeetingEnded(listener: MeetingEndedListener) {
    endedListeners.add(listener);
    return () => {
      endedListeners.delete(listener);
    };
  },

  notifyMeetingEnded(meetingId: string) {
    if (!meetingId) return;
    if (snapshot.activeSession?.meetingId === meetingId) {
      snapshot = SERVER_SNAPSHOT;
      emitStore();
    }
    endedListeners.forEach((listener) => listener(meetingId));
  },
};
