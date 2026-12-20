export type UpgradePromptCode = "PLAN_LIMIT_REACHED" | "UPGRADE_REQUIRED";

export interface UpgradePromptState {
  code: UpgradePromptCode;
  message: string;
  requiredTier?: string | null;
  currentTier?: string | null;
  limit?: number | null;
  currentUsage?: number | null;
}

export interface UpgradeModalSnapshot {
  prompt: UpgradePromptState | null;
}

type Listener = () => void;

const EMPTY_SNAPSHOT: UpgradeModalSnapshot = { prompt: null };

class UpgradeModalStore {
  private snapshot: UpgradeModalSnapshot = EMPTY_SNAPSHOT;
  private listeners = new Set<Listener>();

  getSnapshot(): UpgradeModalSnapshot {
    return this.snapshot;
  }

  open(prompt: UpgradePromptState) {
    this.snapshot = { prompt };
    this.emit();
  }

  close() {
    if (!this.snapshot.prompt) return;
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

export const upgradeModalStore = new UpgradeModalStore();
export const SERVER_UPGRADE_MODAL_SNAPSHOT = EMPTY_SNAPSHOT;
