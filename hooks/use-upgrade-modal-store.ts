"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_UPGRADE_MODAL_SNAPSHOT,
  upgradeModalStore,
} from "@/store/upgrade-modal-store";

export function useUpgradeModalStore() {
  return useSyncExternalStore(
    (listener) => upgradeModalStore.subscribe(listener),
    () => upgradeModalStore.getSnapshot(),
    () => SERVER_UPGRADE_MODAL_SNAPSHOT
  );
}
