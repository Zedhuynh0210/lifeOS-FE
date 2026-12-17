"use client";

import { useNotificationSocket } from "@/hooks/use-notification-socket";
import { useSocialSocket } from "@/hooks/use-social-socket";

export default function NotificationSocketProvider() {
  useNotificationSocket();
  useSocialSocket();
  return null;
}
