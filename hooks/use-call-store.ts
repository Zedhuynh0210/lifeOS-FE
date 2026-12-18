"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_CALL_SNAPSHOT,
  callStore,
  type CallStoreSnapshot,
} from "@/store/call-store";

export function useCallStore(): CallStoreSnapshot {
  return useSyncExternalStore(
    (listener) => callStore.subscribe(listener),
    () => callStore.getSnapshot(),
    () => SERVER_CALL_SNAPSHOT
  );
}
