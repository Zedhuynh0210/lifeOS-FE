import { getVnDateKey } from "@/lib/date";

export type GlobalTaskScopeMode = "date" | "noDeadline" | "week" | "all";

export interface CalendarDateSnapshot {
  todayKey: string;
  selectedDate: string; // YYYY-MM-DD
  calendarMonth: number; // 1..12
  calendarYear: number;
  taskScopeMode: GlobalTaskScopeMode;
  isModalOpen: boolean;
}

type Listener = () => void;

const STORAGE_KEY = "life-os:selected-calendar-date";

function buildDefaultSnapshot(): CalendarDateSnapshot {
  const todayKey = getVnDateKey(new Date());
  return {
    todayKey,
    selectedDate: todayKey,
    calendarMonth: Number(todayKey.slice(5, 7)),
    calendarYear: Number(todayKey.slice(0, 4)),
    taskScopeMode: "date",
    isModalOpen: false,
  };
}

const DEFAULT_SNAPSHOT = buildDefaultSnapshot();

function isValidDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

class CalendarDateStore {
  private snapshot: CalendarDateSnapshot = DEFAULT_SNAPSHOT;
  private hydrated = false;
  private listeners = new Set<Listener>();

  private hydrateIfNeeded() {
    if (this.hydrated || typeof window === "undefined") return;
    this.hydrated = true;
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved && isValidDateKey(saved)) {
        const todayKey = getVnDateKey(new Date());
        this.snapshot = {
          ...this.snapshot,
          todayKey,
          selectedDate: saved,
          calendarMonth: Number(saved.slice(5, 7)),
          calendarYear: Number(saved.slice(0, 4)),
          taskScopeMode: "date",
        };
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private persistDate(dateKey: string) {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, dateKey);
    } catch {
      // Ignore storage access errors
    }
  }

  getSnapshot(): CalendarDateSnapshot {
    this.hydrateIfNeeded();
    return this.snapshot;
  }

  selectDate(dateKey: string) {
    if (!isValidDateKey(dateKey)) return;
    this.hydrateIfNeeded();
    const todayKey = getVnDateKey(new Date());
    this.snapshot = {
      ...this.snapshot,
      todayKey,
      selectedDate: dateKey,
      calendarMonth: Number(dateKey.slice(5, 7)),
      calendarYear: Number(dateKey.slice(0, 4)),
      taskScopeMode: "date",
    };
    this.persistDate(dateKey);
    this.emit();
  }

  jumpToToday() {
    const todayKey = getVnDateKey(new Date());
    this.selectDate(todayKey);
  }

  setTaskScopeMode(mode: GlobalTaskScopeMode) {
    this.hydrateIfNeeded();
    this.snapshot = {
      ...this.snapshot,
      taskScopeMode: mode,
    };
    this.emit();
  }

  setCalendarMonthYear(month: number, year: number) {
    this.hydrateIfNeeded();
    this.snapshot = {
      ...this.snapshot,
      calendarMonth: month,
      calendarYear: year,
    };
    this.emit();
  }

  prevMonth() {
    this.hydrateIfNeeded();
    const { calendarMonth, calendarYear } = this.snapshot;
    if (calendarMonth === 1) {
      this.setCalendarMonthYear(12, calendarYear - 1);
    } else {
      this.setCalendarMonthYear(calendarMonth - 1, calendarYear);
    }
  }

  nextMonth() {
    this.hydrateIfNeeded();
    const { calendarMonth, calendarYear } = this.snapshot;
    if (calendarMonth === 12) {
      this.setCalendarMonthYear(1, calendarYear + 1);
    } else {
      this.setCalendarMonthYear(calendarMonth + 1, calendarYear);
    }
  }

  openModal() {
    this.hydrateIfNeeded();
    if (this.snapshot.isModalOpen) return;
    this.snapshot = { ...this.snapshot, isModalOpen: true };
    this.emit();
  }

  closeModal() {
    this.hydrateIfNeeded();
    if (!this.snapshot.isModalOpen) return;
    this.snapshot = { ...this.snapshot, isModalOpen: false };
    this.emit();
  }

  toggleModal() {
    this.hydrateIfNeeded();
    this.snapshot = {
      ...this.snapshot,
      isModalOpen: !this.snapshot.isModalOpen,
    };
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

export const calendarDateStore = new CalendarDateStore();
export const SERVER_CALENDAR_DATE_SNAPSHOT = DEFAULT_SNAPSHOT;
