"use client";

import { useNotificationSocket } from "@/hooks/use-notification-socket";

export default function NotificationSocketProvider() {
  useNotificationSocket();
  return null;
}
