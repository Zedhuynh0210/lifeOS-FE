"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_DEADLINES_SNAPSHOT,
  deadlinesStore,
} from "@/store/deadlines-store";

const getServerSnapshot = () => SERVER_DEADLINES_SNAPSHOT;

export function useDeadlinesStore() {
  return useSyncExternalStore(
    (listener) => deadlinesStore.subscribe(listener),
    () => deadlinesStore.getSnapshot(),
    getServerSnapshot
  );
}
