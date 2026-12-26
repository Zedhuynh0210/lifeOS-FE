"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useMeetingAttendanceQuery,
  useUpdateAttendanceSettingsMutation,
} from "@/hooks/queries/use-meeting-attendance-query";
import { DEFAULT_ATTENDANCE_SETTINGS } from "@/services/meeting-attendance-mappers";
import type {
  FaceRosterEntry,
  MeetingAttendanceSettings,
} from "@/types/meeting-attendance";

export function useMeetingAttendance(
  meetingId: string,
  fallbackSettings?: MeetingAttendanceSettings,
  fallbackRoster?: FaceRosterEntry[]
) {
  const enabled = Boolean(meetingId);
  const query = useMeetingAttendanceQuery(meetingId, enabled);
  const updateSettingsMutation = useUpdateAttendanceSettingsMutation(meetingId);

  const settings =
    query.data?.settings ?? fallbackSettings ?? DEFAULT_ATTENDANCE_SETTINGS;
  const faceRoster =
    query.data && query.data.faceRoster.length > 0
      ? query.data.faceRoster
      : (fallbackRoster ?? []);
  const records = query.data?.records ?? [];

  const [prevThreshold, setPrevThreshold] = useState(
    settings.absenceThresholdMinutes
  );
  const [thresholdInput, setThresholdInput] = useState(
    String(settings.absenceThresholdMinutes)
  );
  const [previewPhoto, setPreviewPhoto] = useState<{
    url: string;
    name: string;
  } | null>(null);

  if (prevThreshold !== settings.absenceThresholdMinutes) {
    setPrevThreshold(settings.absenceThresholdMinutes);
    setThresholdInput(String(settings.absenceThresholdMinutes));
  }

  const handleToggleEnabled = async () => {
    if (!meetingId || updateSettingsMutation.isPending) return;
    const next = !settings.enabled;
    try {
      await updateSettingsMutation.mutateAsync({ enabled: next });
      toast.success(
        next ? "AI Face Attendance enabled" : "AI Face Attendance disabled"
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update attendance setting"));
    }
  };

  const handleToggleRequireApprovedFace = async () => {
    if (!meetingId || updateSettingsMutation.isPending) return;
    const next = !settings.requireApprovedFace;
    try {
      await updateSettingsMutation.mutateAsync({ requireApprovedFace: next });
      toast.success(
        next
          ? "Approved Face ID is now required to join"
          : "Approved Face ID requirement disabled"
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update attendance setting"));
    }
  };

  const handleSaveThreshold = async () => {
    if (!meetingId || updateSettingsMutation.isPending) return;
    const parsed = Math.round(Number(thresholdInput));
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 60) {
      toast.error("Absence threshold must be between 1 and 60 minutes.");
      return;
    }
    try {
      await updateSettingsMutation.mutateAsync({
        absenceThresholdMinutes: parsed,
      });
      toast.success(`Absence warning threshold set to ${parsed} min`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update threshold"));
    }
  };

  return {
    settings,
    faceRoster,
    records,
    isLoading: query.isLoading && query.fetchStatus !== "idle",
    isFetching: query.isFetching,
    refetch: () => void query.refetch(),
    isUpdatingSettings: updateSettingsMutation.isPending,
    thresholdInput,
    setThresholdInput,
    handleToggleEnabled,
    handleToggleRequireApprovedFace,
    handleSaveThreshold,
    previewPhoto,
    openPreviewPhoto: (url: string, name: string) =>
      setPreviewPhoto({ url, name }),
    closePreviewPhoto: () => setPreviewPhoto(null),
  };
}

export type UseMeetingAttendanceReturn = ReturnType<typeof useMeetingAttendance>;
