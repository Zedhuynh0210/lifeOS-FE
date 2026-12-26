"use client";

import { useState } from "react";
import { toast } from "sonner";
import { buildClientPagination } from "@/components/ui/pagination";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useAdminFaceProfilesQuery,
  useAllowFaceChangeMutation,
  useReviewFaceProfileMutation,
} from "@/hooks/queries/use-admin-face-profiles-query";
import type {
  AdminFaceProfileEntry,
  AdminFaceProfileFilter,
} from "@/types/face-profile";

const PAGE_LIMIT = 20;

export function useAdminFaceProfiles() {
  const [statusFilter, setStatusFilter] =
    useState<AdminFaceProfileFilter>("PENDING");
  const [page, setPage] = useState(1);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] =
    useState<AdminFaceProfileEntry | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const query = useAdminFaceProfilesQuery({
    status: statusFilter,
    page,
    limit: PAGE_LIMIT,
  });
  const reviewMutation = useReviewFaceProfileMutation();
  const allowChangeMutation = useAllowFaceChangeMutation();

  const items = query.data?.items ?? [];
  const pagination =
    query.data?.pagination ?? buildClientPagination(items.length, page, PAGE_LIMIT);

  const handleStatusChange = (next: AdminFaceProfileFilter) => {
    setStatusFilter(next);
    setPage(1);
  };

  const handleApprove = async (entry: AdminFaceProfileEntry) => {
    if (busyUserId) return;
    setBusyUserId(entry.user.id);
    try {
      await reviewMutation.mutateAsync({
        userId: entry.user.id,
        payload: { action: "APPROVE" },
      });
      toast.success(`Approved Face ID for ${entry.user.name}`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to approve face profile"));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (!rejectTarget || busyUserId) return;
    const target = rejectTarget;
    setBusyUserId(target.user.id);
    try {
      await reviewMutation.mutateAsync({
        userId: target.user.id,
        payload: { action: "REJECT", reason },
      });
      setRejectTarget(null);
      toast.success(`Rejected Face ID for ${target.user.name}`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to reject face profile"));
      throw err;
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleAllowChange = async (
    entry: AdminFaceProfileEntry,
    allow: boolean
  ) => {
    if (busyUserId) return;
    setBusyUserId(entry.user.id);
    try {
      await allowChangeMutation.mutateAsync({
        userId: entry.user.id,
        payload: { allow },
      });
      toast.success(
        allow
          ? `Unlocked Face ID change for ${entry.user.name}`
          : `Locked Face ID for ${entry.user.name}`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to update Face ID lock"));
    } finally {
      setBusyUserId(null);
    }
  };

  return {
    statusFilter,
    handleStatusChange,
    items,
    pagination,
    handlePageChange: (nextPage: number) =>
      setPage(Math.min(Math.max(1, nextPage), pagination.pages)),
    isLoading: query.isLoading && query.fetchStatus !== "idle",
    isFetching: query.isFetching,
    isError: query.isError,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : "Failed to load face profiles.",
    refetch: () => void query.refetch(),
    busyUserId,
    rejectTarget,
    openRejectModal: (entry: AdminFaceProfileEntry) => setRejectTarget(entry),
    closeRejectModal: () => {
      if (!reviewMutation.isPending) setRejectTarget(null);
    },
    isRejecting: reviewMutation.isPending,
    handleApprove,
    handleConfirmReject,
    handleToggleAllowChange,
    lightboxImage,
    openLightbox: (url: string, title: string) =>
      setLightboxImage({ url, title }),
    closeLightbox: () => setLightboxImage(null),
  };
}

export type UseAdminFaceProfilesReturn = ReturnType<
  typeof useAdminFaceProfiles
>;
