import type {
  MeetingAttendanceHostAlert,
  MeetingAttendanceSummary,
  MeetingAttendanceWarning,
} from "@/types/meeting-attendance";

export interface MeetingAttendanceUiSnapshot {
  memberWarning: MeetingAttendanceWarning | null;
  hostAlert: MeetingAttendanceHostAlert | null;
  endSummary: MeetingAttendanceSummary | null;
}

type Listener = () => void;

const listeners = new Set<Listener>();

const EMPTY_SNAPSHOT: MeetingAttendanceUiSnapshot = {
  memberWarning: null,
  hostAlert: null,
  endSummary: null,
};

let snapshot: MeetingAttendanceUiSnapshot = EMPTY_SNAPSHOT;

function emit() {
  listeners.forEach((l) => l());
}

export const meetingAttendanceUiStore = {
  getSnapshot(): MeetingAttendanceUiSnapshot {
    return snapshot;
  },

  getServerSnapshot(): MeetingAttendanceUiSnapshot {
    return EMPTY_SNAPSHOT;
  },

  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  setMemberWarning(warning: MeetingAttendanceWarning | null) {
    snapshot = { ...snapshot, memberWarning: warning };
    emit();
  },

  clearMemberWarningForMeeting(meetingId: string) {
    if (snapshot.memberWarning?.meetingId !== meetingId) return;
    snapshot = { ...snapshot, memberWarning: null };
    emit();
  },

  setHostAlert(alert: MeetingAttendanceHostAlert | null) {
    snapshot = { ...snapshot, hostAlert: alert };
    emit();
  },

  clearHostAlertForMeeting(meetingId: string) {
    if (snapshot.hostAlert?.meetingId !== meetingId) return;
    snapshot = { ...snapshot, hostAlert: null };
    emit();
  },

  setEndSummary(summary: MeetingAttendanceSummary | null) {
    snapshot = { ...snapshot, endSummary: summary };
    emit();
  },

  clearRoomAlerts(meetingId: string) {
    const clearWarning = snapshot.memberWarning?.meetingId === meetingId;
    const clearAlert = snapshot.hostAlert?.meetingId === meetingId;
    if (!clearWarning && !clearAlert) return;
    snapshot = {
      ...snapshot,
      memberWarning: clearWarning ? null : snapshot.memberWarning,
      hostAlert: clearAlert ? null : snapshot.hostAlert,
    };
    emit();
  },

  clearAll() {
    snapshot = EMPTY_SNAPSHOT;
    emit();
  },
};
