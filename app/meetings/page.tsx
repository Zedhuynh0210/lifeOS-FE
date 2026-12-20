"use client";

import MeetingsView from "@/components/meetings/meetings-view";
import { useMeetingsPage } from "@/hooks/meetings/use-meetings-page";

export default function MeetingsPage() {
  const meetings = useMeetingsPage();
  return <MeetingsView {...meetings} />;
}
