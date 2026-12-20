import type { SubscriptionAlertState } from "@/types/payment";

export interface SubscriptionAlertSnapshot {
  alert: SubscriptionAlertState | null;
}

type Listener = () => void;

const EMPTY_SNAPSHOT: SubscriptionAlertSnapshot = { alert: null };

function getAlertSessionKey(alert: SubscriptionAlertState): string {
  return `${alert.kind}|${alert.tier}|${alert.endDate ?? alert.expiredAt ?? ""}|${alert.daysRemaining ?? ""}`;
}

class SubscriptionAlertStore {
  private snapshot: SubscriptionAlertSnapshot = EMPTY_SNAPSHOT;
  private dismissedSessionKeys = new Set<string>();
  private listeners = new Set<Listener>();

  getSnapshot(): SubscriptionAlertSnapshot {
    return this.snapshot;
  }

  setExpiringSoon(alert: SubscriptionAlertState) {
    // Do not downgrade an active EXPIRED banner back to EXPIRING_SOON
    if (this.snapshot.alert?.kind === "EXPIRED") return;
    const key = getAlertSessionKey(alert);
    if (this.dismissedSessionKeys.has(key)) return;
    this.snapshot = { alert };
    this.emit();
  }

  setExpired(alert: SubscriptionAlertState) {
    const key = getAlertSessionKey(alert);
    if (this.dismissedSessionKeys.has(key)) return;
    this.snapshot = { alert };
    this.emit();
  }

  dismiss() {
    if (!this.snapshot.alert) return;
    this.dismissedSessionKeys.add(getAlertSessionKey(this.snapshot.alert));
    this.snapshot = EMPTY_SNAPSHOT;
    this.emit();
  }

  clear() {
    this.dismissedSessionKeys.clear();
    if (!this.snapshot.alert) return;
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

export const subscriptionAlertStore = new SubscriptionAlertStore();
export const SERVER_SUBSCRIPTION_ALERT_SNAPSHOT = EMPTY_SNAPSHOT;
