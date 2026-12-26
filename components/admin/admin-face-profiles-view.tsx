"use client";

import {
  AlertCircle,
  Loader2,
  RefreshCw,
  ScanFace,
  X,
} from "lucide-react";
import AdminFaceProfileCard from "@/components/admin/admin-face-profile-card";
import RejectFaceProfileModal from "@/components/admin/reject-face-profile-modal";
import Pagination from "@/components/ui/pagination";
import type { UseAdminFaceProfilesReturn } from "@/hooks/admin/use-admin-face-profiles";
import type { AdminFaceProfileFilter } from "@/types/face-profile";

const STATUS_TABS: Array<{ value: AdminFaceProfileFilter; label: string }> = [
  { value: "PENDING", label: "Pending" },
  { value: "CHANGE_REQUESTED", label: "Change Requests" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ALL", label: "All" },
];

export default function AdminFaceProfilesView({
  statusFilter,
  handleStatusChange,
  items,
  pagination,
  handlePageChange,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  refetch,
  busyUserId,
  rejectTarget,
  openRejectModal,
  closeRejectModal,
  isRejecting,
  handleApprove,
  handleConfirmReject,
  handleToggleAllowChange,
  lightboxImage,
  openLightbox,
  closeLightbox,
}: UseAdminFaceProfilesReturn) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <ScanFace className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-white">
              Face Profiles Review
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Verify user portraits and manage Face ID change unlock requests.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isFetching}
          onClick={refetch}
          className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-white dark:bg-zinc-900/75 border border-zinc-200/80 dark:border-zinc-800/80 w-fit max-w-full overflow-x-auto shadow-xs">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleStatusChange(tab.value)}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                active
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* States & Grid */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-500">
          <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
          <p className="text-sm font-semibold">Loading face profiles...</p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/25 bg-white dark:bg-zinc-900/75 p-8 text-center flex flex-col items-center gap-3">
          <AlertCircle className="h-7 w-7 text-rose-500" />
          <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
            Could not load face profiles
          </p>
          <p className="text-xs text-zinc-500">{errorMessage}</p>
          <button
            type="button"
            onClick={refetch}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/40 p-12 text-center flex flex-col items-center gap-2.5">
          <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <ScanFace className="h-6 w-6" />
          </div>
          <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
            No face profiles in this tab
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Users matching &ldquo;{STATUS_TABS.find((t) => t.value === statusFilter)?.label}&rdquo; will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((entry) => (
              <AdminFaceProfileCard
                key={entry.user.id}
                entry={entry}
                isBusy={busyUserId === entry.user.id}
                onApprove={(item) => void handleApprove(item)}
                onReject={openRejectModal}
                onToggleAllowChange={(item, allow) =>
                  void handleToggleAllowChange(item, allow)
                }
                onPreviewPhoto={openLightbox}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <Pagination
              pagination={pagination}
              onPageChange={handlePageChange}
              isLoading={isFetching}
              itemLabel="profiles"
            />
          )}
        </>
      )}

      <RejectFaceProfileModal
        entry={rejectTarget}
        isSubmitting={isRejecting}
        onClose={closeRejectModal}
        onConfirm={handleConfirmReject}
      />

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white truncate">
                {lightboxImage.title}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close preview"
                className="h-7 w-7 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}
