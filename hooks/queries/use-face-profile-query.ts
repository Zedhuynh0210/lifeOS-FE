"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCookie } from "@/lib/cookies";
import { faceProfileService } from "@/services/face-profile";
import type {
  FaceProfileData,
  RequestFaceChangePayload,
  SubmitFaceProfilePayload,
} from "@/types/face-profile";

export const FACE_PROFILE_QUERY_KEY = ["face-profile"] as const;

export function useFaceProfileQuery(enabled = true) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  return useQuery<FaceProfileData>({
    queryKey: FACE_PROFILE_QUERY_KEY,
    queryFn: () => faceProfileService.getFaceProfile(),
    enabled: Boolean(token && enabled),
    staleTime: 1000 * 30,
  });
}

export function useSubmitFaceProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitFaceProfilePayload) =>
      faceProfileService.submitFaceProfile(payload),
    onSuccess: (next) => {
      queryClient.setQueryData(FACE_PROFILE_QUERY_KEY, next);
      void queryClient.invalidateQueries({ queryKey: FACE_PROFILE_QUERY_KEY });
    },
  });
}

export function useRequestFaceChangeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RequestFaceChangePayload) =>
      faceProfileService.requestFaceChange(payload),
    onSuccess: (next) => {
      queryClient.setQueryData(FACE_PROFILE_QUERY_KEY, next);
      void queryClient.invalidateQueries({ queryKey: FACE_PROFILE_QUERY_KEY });
    },
  });
}
