"use client";

import { useCallSocket } from "@/hooks/use-call-socket";
import { useFaceProfileSocket } from "@/hooks/use-face-profile-socket";
import { useGroupSocket } from "@/hooks/use-group-socket";
import { useMeetingAttendanceSocket } from "@/hooks/use-meeting-attendance-socket";
import { useMeetingControlsSocket } from "@/hooks/use-meeting-controls-socket";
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
  useMeetingControlsSocket();
  useMeetingAttendanceSocket();
  useFaceProfileSocket();
  return null;
}
