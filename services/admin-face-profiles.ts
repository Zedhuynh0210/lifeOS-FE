import apiClient from "@/lib/axios";
import { normalizePagination } from "@/components/ui/pagination";
import { normalizeFaceProfile } from "@/services/face-profile";
import type {
  AdminFaceProfileEntry,
  AdminFaceProfilesPageResult,
  AllowFaceChangePayload,
  FaceProfileData,
  GetAdminFaceProfilesParams,
  ReviewFaceProfilePayload,
} from "@/types/face-profile";

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as UnknownRecord)
    : null;
}

function asStr(v: unknown, fallback = ""): string {
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

function mapAdminEntry(raw: unknown): AdminFaceProfileEntry | null {
  const rec = asRecord(raw);
  if (!rec) return null;

  const userRec = asRecord(rec.user) ?? rec;
  const userId = asStr(userRec._id) || asStr(userRec.id) || asStr(rec.userId);
  if (!userId) return null;

  const faceSource = rec.faceProfile ?? rec;

  return {
    user: {
      id: userId,
      name: asStr(userRec.name) || asStr(userRec.email) || "User",
      email: asStr(userRec.email),
      avatar: asStr(userRec.avatar) || undefined,
    },
    faceProfile: normalizeFaceProfile(faceSource),
  };
}

function assertSuccess(raw: unknown, fallback: string) {
  const rec = asRecord(raw);
  if (rec && "success" in rec && rec.success === false) {
    throw new Error(asStr(rec.message) || fallback);
  }
}

export const adminFaceProfileService = {
  async getFaceProfiles(
    params: GetAdminFaceProfilesParams
  ): Promise<AdminFaceProfilesPageResult> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const response = await apiClient.get("users/admin/face-profiles", {
      params: {
        status: params.status,
        page,
        limit,
      },
    });
    assertSuccess(response.data, "Failed to load face profiles");

    const env = asRecord(response.data) ?? {};
    const inner = asRecord(env.data);
    const rawList = Array.isArray(env.data)
      ? env.data
      : Array.isArray(inner?.items)
        ? inner.items
        : Array.isArray(inner?.profiles)
          ? inner.profiles
          : Array.isArray(inner?.data)
            ? inner.data
            : [];

    const items = rawList
      .map(mapAdminEntry)
      .filter((entry): entry is AdminFaceProfileEntry => entry !== null);

    const rawPag =
      asRecord(env.pagination) ?? asRecord(inner?.pagination) ?? undefined;

    return {
      items,
      pagination: normalizePagination(
        rawPag as
          | { total?: number; page?: number; limit?: number; pages?: number }
          | undefined,
        items.length,
        page,
        limit
      ),
    };
  },

  async reviewFaceProfile(
    userId: string,
    payload: ReviewFaceProfilePayload
  ): Promise<FaceProfileData> {
    const response = await apiClient.patch(
      `users/admin/face-profiles/${encodeURIComponent(userId)}/review`,
      {
        action: payload.action,
        ...(payload.reason?.trim() ? { reason: payload.reason.trim() } : {}),
      }
    );
    assertSuccess(response.data, "Failed to review face profile");
    return normalizeFaceProfile(response.data);
  },

  async allowFaceChange(
    userId: string,
    payload: AllowFaceChangePayload
  ): Promise<FaceProfileData> {
    const response = await apiClient.patch(
      `users/admin/face-profiles/${encodeURIComponent(userId)}/allow-change`,
      { allow: payload.allow }
    );
    assertSuccess(response.data, "Failed to update face change lock");
    return normalizeFaceProfile(response.data);
  },
};
