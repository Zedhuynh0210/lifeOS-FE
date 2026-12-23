import type {
  MeetingControls,
  MeetingLiveKitCredentials,
} from "@/types/meeting";

export interface ActiveMeetingSession {
  meetingId: string;
  title: string;
  conversationId: string | null;
  isHost: boolean;
  controls?: MeetingControls;
  livekit: MeetingLiveKitCredentials;
}

export interface MeetingControlCommand {
  meetingId: string;
  muteAudio: boolean;
  muteVideo: boolean;
}

export interface MeetingKickedNotice {
  meetingId: string;
  reason?: string;
  banFromRejoin?: boolean;
  byHostName?: string;
}

export interface MeetingRealtimeSnapshot {
  activeSession: ActiveMeetingSession | null;
  isMinimized: boolean;
  kickedNotice: MeetingKickedNotice | null;
}

type StoreListener = () => void;
type MeetingEndedListener = (meetingId: string) => void;
type ControlActionListener = (cmd: MeetingControlCommand) => void;
type KickedListener = (notice: MeetingKickedNotice) => void;

const storeListeners = new Set<StoreListener>();
const endedListeners = new Set<MeetingEndedListener>();
const controlActionListeners = new Set<ControlActionListener>();
const kickedListeners = new Set<KickedListener>();
const locallyEndedAt = new Map<string, number>();

const LOCAL_END_DEDUPE_MS = 6000;

const SERVER_SNAPSHOT: MeetingRealtimeSnapshot = {
  activeSession: null,
  isMinimized: false,
  kickedNotice: null,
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
      kickedNotice: null,
    };
    emitStore();
  },

  updateSessionMeta(
    meetingId: string,
    patch: Partial<
      Pick<
        ActiveMeetingSession,
        "title" | "conversationId" | "isHost" | "controls"
      >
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
    const nextControls = patch.controls ?? current.controls;
    const controlsChanged =
      patch.controls !== undefined &&
      JSON.stringify(patch.controls) !== JSON.stringify(current.controls);
    if (
      nextTitle === current.title &&
      nextConv === current.conversationId &&
      nextHost === current.isHost &&
      !controlsChanged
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
        controls: nextControls,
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
    snapshot = { ...snapshot, activeSession: null, isMinimized: false };
    emitStore();
  },

  clearKickedNotice() {
    if (!snapshot.kickedNotice) return;
    snapshot = { ...snapshot, kickedNotice: null };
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
      snapshot = { ...snapshot, activeSession: null, isMinimized: false };
      emitStore();
    }
    endedListeners.forEach((listener) => listener(meetingId));
  },

  subscribeControlAction(listener: ControlActionListener) {
    controlActionListeners.add(listener);
    return () => {
      controlActionListeners.delete(listener);
    };
  },

  emitControlAction(cmd: MeetingControlCommand) {
    controlActionListeners.forEach((listener) => listener(cmd));
  },

  subscribeKicked(listener: KickedListener) {
    kickedListeners.add(listener);
    return () => {
      kickedListeners.delete(listener);
    };
  },

  notifyKicked(notice: MeetingKickedNotice) {
    kickedListeners.forEach((listener) => listener(notice));
    const isSameRoom = snapshot.activeSession?.meetingId === notice.meetingId;
    snapshot = {
      activeSession: isSameRoom ? null : snapshot.activeSession,
      isMinimized: isSameRoom ? false : snapshot.isMinimized,
      kickedNotice: notice,
    };
    emitStore();
  },
};
