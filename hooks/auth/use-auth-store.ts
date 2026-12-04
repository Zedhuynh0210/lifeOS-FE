"use client";

import { useCallback, useSyncExternalStore } from "react";
import { authStore } from "@/store/auth-store";
import { UserProfile } from "@/types/auth";

const getServerSnapshot = () => null;

export function useAuthStore() {
  const user = useSyncExternalStore(
    (listener) => authStore.subscribe(listener),
    () => authStore.getUser(),
    getServerSnapshot
  );

  const updateStoreUser = useCallback((newUser: UserProfile | null) => {
    authStore.setUser(newUser);
  }, []);

  return {
    user,
    setUser: updateStoreUser,
  };
}
