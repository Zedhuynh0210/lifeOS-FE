"use client";

import FaceCaptureModal from "@/components/profile/face-capture-modal";
import FaceChangeRequestModal from "@/components/profile/face-change-request-modal";
import FaceProfileCard from "@/components/profile/face-profile-card";
import { useFaceProfile } from "@/hooks/profile/use-face-profile";

export default function FaceProfileSection() {
  const face = useFaceProfile();

  return (
    <>
      <FaceProfileCard
        faceProfile={face.faceProfile}
        isLoading={face.isLoading}
        isFetching={face.isFetching}
        onRefetch={face.refetch}
        onOpenCapture={face.openCaptureModal}
        onOpenChangeRequest={face.openChangeModal}
      />

      <FaceCaptureModal
        open={face.isCaptureModalOpen}
        isSubmitting={face.isSubmittingPhoto}
        submitError={face.submitError}
        onClearError={face.clearSubmitError}
        onClose={face.closeCaptureModal}
        onSubmit={face.handleSubmitFacePhoto}
      />

      <FaceChangeRequestModal
        open={face.isChangeModalOpen}
        isSubmitting={face.isRequestingChange}
        onClose={face.closeChangeModal}
        onSubmit={face.handleRequestFaceChange}
      />
    </>
  );
}
