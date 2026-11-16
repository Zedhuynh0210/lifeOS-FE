import { useState, useEffect, useCallback } from "react";
import { authStore } from "@/store/auth-store";
import { UserProfile } from "@/types/auth";

export function useAuthStore() {
  const [user, setUser] = useState<UserProfile | null>(authStore.getUser());

  useEffect(() => {
    // Sync initial state
    setUser(authStore.getUser());
    
    // Subscribe to updates
    return authStore.subscribe((newUser) => {
      setUser(newUser);
    });
  }, []);

  const updateStoreUser = useCallback((newUser: UserProfile | null) => {
    authStore.setUser(newUser);
  }, []);

  return {
    user,
    setUser: updateStoreUser
  };
}
