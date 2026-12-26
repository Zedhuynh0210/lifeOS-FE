"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { FACE_PROFILE_QUERY_KEY } from "@/hooks/queries/use-face-profile-query";
import { normalizeFaceProfile } from "@/services/face-profile";
import type { FaceProfileData } from "@/types/face-profile";

export function useFaceProfileSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socket = connectNotificationSocket(token);

    const handleFaceProfileUpdated = (payload?: unknown) => {
      if (!payload || typeof payload !== "object") return;
      const prev = queryClient.getQueryData<FaceProfileData>(
        FACE_PROFILE_QUERY_KEY
      );
      const next = normalizeFaceProfile(payload);
      queryClient.setQueryData<FaceProfileData>(FACE_PROFILE_QUERY_KEY, next);
      void queryClient.invalidateQueries({ queryKey: FACE_PROFILE_QUERY_KEY });

      if (next.status === "APPROVED" && next.canChangeFace && !prev?.canChangeFace) {
        toast.info(
          "Admin unlocked your Face ID. You can now register a new face photo."
        );
      } else if (next.status === "APPROVED" && prev?.status !== "APPROVED") {
        toast.success("Your Face ID has been approved and verified!");
      } else if (next.status === "REJECTED" && prev?.status !== "REJECTED") {
        toast.error("Your Face ID registration was rejected.", {
          description: next.rejectionReason || "Please submit a clearer photo.",
        });
      }
    };

    socket.on("face_profile:updated", handleFaceProfileUpdated);
    return () => {
      socket.off("face_profile:updated", handleFaceProfileUpdated);
    };
  }, [queryClient, pathname]);
}
