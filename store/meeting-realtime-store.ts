import type {
  MeetingControls,
  MeetingLiveKitCredentials,
} from "@/types/meeting";
import type {
  FaceRosterEntry,
  MeetingAttendanceSettings,
} from "@/types/meeting-attendance";

export interface ActiveMeetingSession {
  meetingId: string;
  title: string;
  conversationId: string | null;
  isHost: boolean;
  controls?: MeetingControls;
  attendanceSettings?: MeetingAttendanceSettings;
  faceRoster?: FaceRosterEntry[];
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
        | "title"
        | "conversationId"
        | "isHost"
        | "controls"
        | "attendanceSettings"
        | "faceRoster"
      >
    >
  ) {
    const current = snapshot.activeSession;
    if (!current || current.meetingId !== meetingId) return;
    const next: ActiveMeetingSession = {
      ...current,
      title: patch.title ?? current.title,
      conversationId:
        patch.conversationId !== undefined
          ? patch.conversationId
          : current.conversationId,
      isHost: patch.isHost ?? current.isHost,
      controls: patch.controls ?? current.controls,
      attendanceSettings:
        patch.attendanceSettings ?? current.attendanceSettings,
      faceRoster: patch.faceRoster ?? current.faceRoster,
    };
    if (
      next.title === current.title &&
      next.conversationId === current.conversationId &&
      next.isHost === current.isHost &&
      JSON.stringify(next.controls) === JSON.stringify(current.controls) &&
      JSON.stringify(next.attendanceSettings) ===
        JSON.stringify(current.attendanceSettings) &&
      JSON.stringify(next.faceRoster) === JSON.stringify(current.faceRoster)
    ) {
      return;
    }
    snapshot = { ...snapshot, activeSession: next };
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
