import type { KanbanTask } from "@/types/task";

export interface DeadlinesSnapshot {
  overdue: KanbanTask[];
  approaching: KanbanTask[];
  hasReceived: boolean;
}

type Listener = () => void;

const EMPTY_SNAPSHOT: DeadlinesSnapshot = {
  overdue: [],
  approaching: [],
  hasReceived: false,
};

class DeadlinesStore {
  private snapshot: DeadlinesSnapshot = EMPTY_SNAPSHOT;
  private listeners = new Set<Listener>();

  getSnapshot(): DeadlinesSnapshot {
    return this.snapshot;
  }

  setDeadlines(overdue: KanbanTask[], approaching: KanbanTask[]) {
    this.snapshot = {
      overdue,
      approaching,
      hasReceived: true,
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

export const deadlinesStore = new DeadlinesStore();
export const SERVER_DEADLINES_SNAPSHOT = EMPTY_SNAPSHOT;
