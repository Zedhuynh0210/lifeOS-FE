import { UserProfile } from "@/types/auth";

type Listener = (user: UserProfile | null) => void;

class AuthStore {
  private user: UserProfile | null = null;
  private listeners = new Set<Listener>();

  setUser(user: UserProfile | null) {
    this.user = user;
    this.listeners.forEach((listener) => listener(user));
  }

  getUser() {
    return this.user;
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const authStore = new AuthStore();
