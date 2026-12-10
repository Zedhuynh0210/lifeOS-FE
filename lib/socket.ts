import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "@/lib/auth-tokens";

const SOCKET_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://lifeos-be-mmx9.onrender.com"
).replace(/\/+$/, "");

let socketInstance: Socket | null = null;
let currentToken: string | null = null;

export function getAuthToken(): string | null {
  return getAccessToken();
}

export function connectNotificationSocket(token: string): Socket {
  if (socketInstance && currentToken === token) {
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
    return socketInstance;
  }

  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }

  currentToken = token;
  socketInstance = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  return socketInstance;
}

export function updateNotificationSocketToken(newToken: string) {
  currentToken = newToken;
  if (socketInstance) {
    socketInstance.auth = { token: newToken };
  }
}

export function getNotificationSocket(): Socket | null {
  return socketInstance;
}

export function disconnectNotificationSocket() {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
  currentToken = null;
}
