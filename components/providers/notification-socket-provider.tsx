"use client";

import { useCallSocket } from "@/hooks/use-call-socket";
import { useNotificationSocket } from "@/hooks/use-notification-socket";
import { usePaymentSocket } from "@/hooks/use-payment-socket";
import { useSocialSocket } from "@/hooks/use-social-socket";

export default function NotificationSocketProvider() {
  useNotificationSocket();
  useSocialSocket();
  useCallSocket();
  usePaymentSocket();
  return null;
}
