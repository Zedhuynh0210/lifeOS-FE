"use client";

import CalendarModalView from "@/components/navbar/calendar-modal-view";
import { useCalendarModal } from "@/hooks/navbar/use-calendar-modal";

export default function CalendarModal() {
  const modal = useCalendarModal();

  return <CalendarModalView {...modal} />;
}
