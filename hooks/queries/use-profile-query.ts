"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/auth";
import { getCookie } from "@/lib/cookies";
import { ChangePasswordRequest, UserProfile } from "@/types/auth";

export const PROFILE_QUERY_KEY = ["profile"] as const;

export function useProfileQuery() {
  const token = typeof window !== "undefined" ? getCookie("token") : null;

  return useQuery<UserProfile | null>({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async () => {
      const data = await authService.getProfile();
      return data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5, // 5 minutes: data is fresh, 0ms load when switching routes
    // Khi disabled (không có token), trả null ngay thay vì pending mãi
    placeholderData: null,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => authService.updateProfile(formData),
    onSuccess: () => {
      // Invalidate and refetch profile data in background
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      // Notify other parts of the app (like Navbar)
      window.dispatchEvent(new Event("profileUpdate"));
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => authService.changePassword(data),
  });
}

export function useSetPasswordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { password: string; confirmPassword: string }) => authService.setPassword(data),
    onSuccess: () => {
      // Invalidate profile query so hasPassword changes to true across the app
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      window.dispatchEvent(new Event("profileUpdate"));
    },
  });
}
