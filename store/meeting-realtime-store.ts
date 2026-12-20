type MeetingEndedListener = (meetingId: string) => void;

const endedListeners = new Set<MeetingEndedListener>();
const locallyEndedAt = new Map<string, number>();
let activeRoomMeetingId: string | null = null;

const LOCAL_END_DEDUPE_MS = 6000;

export const meetingRealtimeStore = {
  setActiveRoomMeetingId(meetingId: string | null) {
    activeRoomMeetingId = meetingId;
  },

  getActiveRoomMeetingId(): string | null {
    return activeRoomMeetingId;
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
    endedListeners.forEach((listener) => listener(meetingId));
  },
};
