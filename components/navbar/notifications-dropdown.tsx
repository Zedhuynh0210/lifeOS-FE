"use client";

import NotificationsDropdownView from "@/components/navbar/notifications-dropdown-view";
import { useNotificationsDropdown } from "@/hooks/navbar/use-notifications-dropdown";
import type { UserProfile } from "@/types/auth";

interface NotificationsDropdownProps {
  user: UserProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function NotificationsDropdown({
  open,
  onOpenChange,
}: NotificationsDropdownProps) {
  const state = useNotificationsDropdown({ open, onOpenChange });

  return <NotificationsDropdownView {...state} />;
}
