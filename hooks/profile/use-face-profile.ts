"use client";

import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useFaceProfileQuery,
  useRequestFaceChangeMutation,
  useSubmitFaceProfileMutation,
} from "@/hooks/queries/use-face-profile-query";
import { DEFAULT_FACE_PROFILE } from "@/services/face-profile";
import type { SubmitFaceProfilePayload } from "@/types/face-profile";

export function useFaceProfile() {
  const query = useFaceProfileQuery(true);
  const submitMutation = useSubmitFaceProfileMutation();
  const requestChangeMutation = useRequestFaceChangeMutation();

  const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
  const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const faceProfile = query.data ?? DEFAULT_FACE_PROFILE;

  const openCaptureModal = () => {
    setSubmitError(null);
    setIsCaptureModalOpen(true);
  };

  const closeCaptureModal = () => {
    if (submitMutation.isPending) return;
    setIsCaptureModalOpen(false);
    setSubmitError(null);
  };

  const openChangeModal = () => {
    setIsChangeModalOpen(true);
  };

  const closeChangeModal = () => {
    if (requestChangeMutation.isPending) return;
    setIsChangeModalOpen(false);
  };

  const handleSubmitFacePhoto = async (payload: SubmitFaceProfilePayload) => {
    if (submitMutation.isPending) return;
    setSubmitError(null);
    try {
      await submitMutation.mutateAsync(payload);
      setIsCaptureModalOpen(false);
      toast.success(
        "Face photo submitted! Waiting for Admin review and approval."
      );
    } catch (err: unknown) {
      const code = axios.isAxiosError(err)
        ? (err.response?.data as { code?: string } | undefined)?.code
        : undefined;

      if (code === "NO_FACE_DETECTED") {
        const msg =
          "No clear face detected. Please look straight at the camera in good lighting and try again.";
        setSubmitError(msg);
        toast.error(msg);
        return;
      }

      if (code === "FACE_CHANGE_LOCKED") {
        const msg =
          "Your Face ID is already approved and locked. Please request an unlock from Admin first.";
        setSubmitError(msg);
        toast.error(msg);
        void query.refetch();
        return;
      }

      const fallbackMsg = getApiErrorMessage(
        err,
        "Failed to submit face photo. Please try again."
      );
      setSubmitError(fallbackMsg);
      toast.error(fallbackMsg);
    }
  };

  const handleRequestFaceChange = async (reason: string) => {
    if (requestChangeMutation.isPending) return;
    try {
      await requestChangeMutation.mutateAsync({ reason });
      setIsChangeModalOpen(false);
      toast.success("Face change request sent to Admin.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to submit change request"));
      throw err;
    }
  };

  return {
    faceProfile,
    isLoading: query.isLoading && query.fetchStatus !== "idle",
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: () => void query.refetch(),
    isCaptureModalOpen,
    openCaptureModal,
    closeCaptureModal,
    isSubmittingPhoto: submitMutation.isPending,
    submitError,
    clearSubmitError: () => setSubmitError(null),
    handleSubmitFacePhoto,
    isChangeModalOpen,
    openChangeModal,
    closeChangeModal,
    isRequestingChange: requestChangeMutation.isPending,
    handleRequestFaceChange,
  };
}

export type UseFaceProfileReturn = ReturnType<typeof useFaceProfile>;
