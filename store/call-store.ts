import type {
  ActiveCallSessionState,
  IncomingCallData,
} from "@/types/call";

export interface CallStoreSnapshot {
  incomingCall: IncomingCallData | null;
  activeCall: ActiveCallSessionState | null;
}

type Listener = () => void;

const EMPTY_SNAPSHOT: CallStoreSnapshot = {
  incomingCall: null,
  activeCall: null,
};

class CallStore {
  private snapshot: CallStoreSnapshot = EMPTY_SNAPSHOT;
  private listeners = new Set<Listener>();

  getSnapshot(): CallStoreSnapshot {
    return this.snapshot;
  }

  setIncomingCall(call: IncomingCallData | null) {
    // Do not interrupt if user is already in this exact call
    if (
      call &&
      this.snapshot.activeCall &&
      this.snapshot.activeCall.callId === call.callId
    ) {
      return;
    }
    this.snapshot = { ...this.snapshot, incomingCall: call };
    this.emit();
  }

  clearIncomingCall(callId?: string) {
    if (!this.snapshot.incomingCall) return;
    if (callId && this.snapshot.incomingCall.callId !== callId) return;
    this.snapshot = { ...this.snapshot, incomingCall: null };
    this.emit();
  }

  setActiveCall(call: ActiveCallSessionState | null) {
    this.snapshot = {
      incomingCall:
        call && this.snapshot.incomingCall?.callId === call.callId
          ? null
          : this.snapshot.incomingCall,
      activeCall: call,
    };
    this.emit();
  }

  markActiveCallConnected(callId?: string) {
    const current = this.snapshot.activeCall;
    if (!current) return;
    if (callId && current.callId !== callId) return;
    if (current.uiStatus === "CONNECTED" && current.connectedAtMs) return;

    this.snapshot = {
      ...this.snapshot,
      activeCall: {
        ...current,
        uiStatus: "CONNECTED",
        statusNotice: null,
        connectedAtMs: current.connectedAtMs ?? Date.now(),
      },
    };
    this.emit();
  }

  markActiveCallBusy(conversationId?: string, notice = "The user is busy") {
    const current = this.snapshot.activeCall;
    if (!current) return;
    if (conversationId && current.conversationId !== conversationId) return;

    this.snapshot = {
      ...this.snapshot,
      activeCall: {
        ...current,
        uiStatus: "BUSY",
        statusNotice: notice,
      },
    };
    this.emit();
  }

  clearActiveCall(callId?: string) {
    if (!this.snapshot.activeCall) return;
    if (callId && this.snapshot.activeCall.callId !== callId) return;
    this.snapshot = { ...this.snapshot, activeCall: null };
    this.emit();
  }

  clearAll() {
    if (!this.snapshot.incomingCall && !this.snapshot.activeCall) return;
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

export const callStore = new CallStore();
export const SERVER_CALL_SNAPSHOT = EMPTY_SNAPSHOT;
