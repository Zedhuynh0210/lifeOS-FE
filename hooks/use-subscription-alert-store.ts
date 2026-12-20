"use client";

import { useSyncExternalStore } from "react";
import {
  SERVER_SUBSCRIPTION_ALERT_SNAPSHOT,
  subscriptionAlertStore,
} from "@/store/subscription-alert-store";

export function useSubscriptionAlertStore() {
  return useSyncExternalStore(
    (listener) => subscriptionAlertStore.subscribe(listener),
    () => subscriptionAlertStore.getSnapshot(),
    () => SERVER_SUBSCRIPTION_ALERT_SNAPSHOT
  );
}
