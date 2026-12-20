"use client";

import { useCallSocket } from "@/hooks/use-call-socket";
import { useGroupSocket } from "@/hooks/use-group-socket";
import { useMeetingSocket } from "@/hooks/use-meeting-socket";
import { useNotificationSocket } from "@/hooks/use-notification-socket";
import { usePaymentSocket } from "@/hooks/use-payment-socket";
import { useSocialSocket } from "@/hooks/use-social-socket";

export default function NotificationSocketProvider() {
  useNotificationSocket();
  useSocialSocket();
  useGroupSocket();
  useCallSocket();
  usePaymentSocket();
  useMeetingSocket();
  return null;
}
