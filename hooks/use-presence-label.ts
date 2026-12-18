"use client";

import { useSyncExternalStore } from "react";
import { useSocialRealtimeStore } from "@/hooks/use-social-realtime-store";

type ClockListener = () => void;

const clockListeners = new Set<ClockListener>();
let currentMinuteTick = Math.floor(Date.now() / 30_000);
let clockInterval: ReturnType<typeof setInterval> | null = null;

function subscribeClock(listener: ClockListener) {
  clockListeners.add(listener);
  if (!clockInterval && typeof window !== "undefined") {
    clockInterval = setInterval(() => {
      const nextTick = Math.floor(Date.now() / 30_000);
      if (nextTick !== currentMinuteTick) {
        currentMinuteTick = nextTick;
        clockListeners.forEach((cb) => cb());
      }
    }, 30_000);
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  };
}

function getClockSnapshot() {
  return currentMinuteTick;
}

function getServerClockSnapshot() {
  return 0;
}

export function formatOfflineDuration(
  lastSeenAt?: string | null,
  nowMs?: number
): string {
  if (!lastSeenAt) return "Offline";
  const parsed = new Date(lastSeenAt).getTime();
  if (Number.isNaN(parsed)) return "Offline";

  const now = nowMs ?? Date.now();
  const diffMs = Math.max(0, now - parsed);
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) return "Offline just now";
  if (diffMinutes < 60) return `Offline ${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Offline ${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `Offline ${diffDays}d ago`;
}

export function useUserPresenceInfo(
  userId?: string | null,
  fallbackOnline = false,
  fallbackLastSeenAt?: string | null
) {
  const { presenceByUserId } = useSocialRealtimeStore();
  const tick = useSyncExternalStore(
    subscribeClock,
    getClockSnapshot,
    getServerClockSnapshot
  );

  const entry = userId ? presenceByUserId[userId] : undefined;
  const isOnline = entry ? entry.isOnline : fallbackOnline;
  const lastSeenAt = entry?.lastSeenAt ?? fallbackLastSeenAt ?? null;

  const statusLabel = isOnline
    ? "Online"
    : tick === 0
      ? "Offline"
      : formatOfflineDuration(lastSeenAt, tick * 30_000 + 29_000);

  return { isOnline, lastSeenAt, statusLabel };
}
