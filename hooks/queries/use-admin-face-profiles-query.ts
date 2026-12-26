"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getCookie } from "@/lib/cookies";
import { adminFaceProfileService } from "@/services/admin-face-profiles";
import type {
  AdminFaceProfilesPageResult,
  AllowFaceChangePayload,
  GetAdminFaceProfilesParams,
  ReviewFaceProfilePayload,
} from "@/types/face-profile";

export const ADMIN_FACE_PROFILES_QUERY_KEY = ["admin-face-profiles"] as const;

export function useAdminFaceProfilesQuery(
  params: GetAdminFaceProfilesParams,
  enabled = true
) {
  const token = typeof window !== "undefined" ? getCookie("token") : null;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;

  return useQuery<AdminFaceProfilesPageResult>({
    queryKey: [
      ...ADMIN_FACE_PROFILES_QUERY_KEY,
      params.status,
      page,
      limit,
    ] as const,
    queryFn: () =>
      adminFaceProfileService.getFaceProfiles({
        status: params.status,
        page,
        limit,
      }),
    enabled: Boolean(token && enabled),
    staleTime: 1000 * 20,
    placeholderData: keepPreviousData,
  });
}

export function useReviewFaceProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: ReviewFaceProfilePayload;
    }) => adminFaceProfileService.reviewFaceProfile(userId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_FACE_PROFILES_QUERY_KEY,
      });
    },
  });
}

export function useAllowFaceChangeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: AllowFaceChangePayload;
    }) => adminFaceProfileService.allowFaceChange(userId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_FACE_PROFILES_QUERY_KEY,
      });
    },
  });
}
