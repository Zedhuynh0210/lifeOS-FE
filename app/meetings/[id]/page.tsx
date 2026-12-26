"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MeetingDetailView from "@/components/meetings/meeting-detail-view";
import { useMeetingDetail } from "@/hooks/meetings/use-meeting-detail";

function MeetingDetailContent() {
  const params = useParams<{ id: string }>();
  const meetingId = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");
  const detail = useMeetingDetail(meetingId);
  return <MeetingDetailView {...detail} />;
}

export default function MeetingDetailPage() {
  return (
    <Suspense fallback={null}>
      <MeetingDetailContent />
    </Suspense>
  );
}
